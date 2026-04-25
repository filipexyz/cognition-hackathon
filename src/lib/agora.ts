import { generateConvoAIToken, generateRtcToken } from "agora-agent-server-sdk";

export const DEFAULT_USER_UID = Number(process.env.NEXT_PUBLIC_AGORA_USER_UID || 1002);
export const DEFAULT_AGENT_UID = Number(process.env.AGORA_AGENT_UID || 1001);
export const DEFAULT_AVATAR_UID = Number(process.env.AGORA_AVATAR_UID || 1003);
export const AGORA_API_BASE = "https://api.agora.io/api/conversational-ai-agent/v2";

type JsonObject = Record<string, unknown>;

export type AgoraTokenResponse = {
  appId: string;
  channel: string;
  uid: number;
  token: string;
  expiresIn: number;
};

export type AgentJoinInput = {
  channel: string;
  userUid?: number;
  agentUid?: number;
};

export type AgentJoinResponse = {
  agent_id: string;
  create_ts?: number;
  status: string;
};

export type AgentHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AgentHistoryResponse = {
  agent_id: string;
  start_ts?: number;
  status: string;
  contents: AgentHistoryMessage[];
};

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function optionalJsonEnv(name: string): JsonObject | undefined {
  const raw = process.env[name];
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as JsonObject;
  } catch {
    throw new Error(`${name} must be valid JSON`);
  }
}

export function getAgoraCredentials() {
  return {
    appId: requiredEnv("AGORA_APP_ID"),
    appCertificate: requiredEnv("AGORA_APP_CERTIFICATE"),
  };
}

export function createRtcToken(channel: string, uid: number): AgoraTokenResponse {
  const { appId, appCertificate } = getAgoraCredentials();
  const expiresIn = 60 * 60;
  const token = generateRtcToken({
    appId,
    appCertificate,
    channel,
    uid,
    expirySeconds: expiresIn,
  });

  return { appId, channel, uid, token, expiresIn };
}

export function createConvoAIToken(channel: string, agentUid: number) {
  const { appId, appCertificate } = getAgoraCredentials();
  return generateConvoAIToken({
    appId,
    appCertificate,
    channelName: channel,
    account: String(agentUid),
    tokenExpire: 60 * 60,
  });
}

export function agoraAuthHeader(agentToken: string) {
  const customerId = process.env.AGORA_CUSTOMER_ID;
  const customerSecret = process.env.AGORA_CUSTOMER_SECRET;

  if (customerId && customerSecret) {
    const encoded = Buffer.from(`${customerId}:${customerSecret}`).toString("base64");
    return `Basic ${encoded}`;
  }

  return `agora token=${agentToken}`;
}

function baseSystemPrompt() {
  return [
    "Voce e o intake agent do prox.city para uma demo de hackathon.",
    "Conduza uma conversa curta em portugues.",
    "Objetivo: entender a pessoa antes de acionar agentes.",
    "Faca no maximo quatro perguntas, uma por vez:",
    "1. o que a pessoa sabe fazer muito bem;",
    "2. o que ela quer construir ou ajudar agora;",
    "3. o que ela toparia delegar para uma maquina ou Devin;",
    "4. quais limites, criterios ou revisoes humanas sao obrigatorios.",
    "No fim, resuma em voz natural o perfil e diga que o sistema vai montar um deal humano + Devin.",
    "Nao fale como marketplace generico. O humano continua no centro.",
  ].join("\n");
}

function defaultLlmConfig() {
  return {
    system_messages: [{ role: "system", content: baseSystemPrompt() }],
    max_history: 32,
    greeting_message:
      "Oi. Eu vou te entrevistar rapido para montar seu perfil e um deal humano mais Devin. Primeiro: o que voce sabe fazer muito bem?",
    failure_message: "Segura um segundo, vou reorganizar a pergunta.",
  };
}

function buildAvatarConfig(channel: string) {
  const vendor = process.env.AGORA_AVATAR_VENDOR;
  const apiKey = process.env.AGORA_AVATAR_API_KEY;
  const avatarId = process.env.AGORA_AVATAR_ID;

  if (!vendor || !apiKey) return undefined;

  const avatarUid = Number(process.env.AGORA_AVATAR_UID || DEFAULT_AVATAR_UID);
  const avatarToken = createRtcToken(channel, avatarUid).token;
  const params: JsonObject = {
    api_key: apiKey,
    agora_uid: String(avatarUid),
    agora_token: avatarToken,
  };

  if (avatarId) params.avatar_id = avatarId;

  if (vendor === "liveavatar") {
    params.quality = process.env.AGORA_AVATAR_QUALITY || "high";
    params.disable_idle_timeout = false;
    params.activity_idle_timeout = Number(process.env.AGORA_AVATAR_IDLE_TIMEOUT || 120);
  }

  if (vendor === "anam") {
    params.sample_rate = Number(process.env.AGORA_AVATAR_SAMPLE_RATE || 24000);
    params.quality = process.env.AGORA_AVATAR_QUALITY || "high";
    params.video_encoding = process.env.AGORA_AVATAR_VIDEO_ENCODING || "H264";
  }

  if (vendor === "akool" && !avatarId) {
    throw new Error("AGORA_AVATAR_ID is required for Akool avatars.");
  }

  return {
    vendor,
    enable: true,
    params,
  };
}

export function buildAgentJoinBody(input: Required<AgentJoinInput>, agentToken: string) {
  const pipelineId = process.env.AGORA_AGENT_PIPELINE_ID;
  const configuredTtsVendor = process.env.AGORA_TTS_VENDOR;
  const ttsParams = optionalJsonEnv("AGORA_TTS_PARAMS_JSON");
  const preset =
    process.env.AGORA_AGENT_PRESET ||
    (configuredTtsVendor && ttsParams
      ? "deepgram_nova_2,openai_gpt_4o_mini"
      : "deepgram_nova_2,openai_gpt_4o_mini,openai_tts_1");
  const name = `prox-city-${input.channel}-${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, "-");

  const baseProperties: JsonObject = {
    channel: input.channel,
    token: agentToken,
    agent_rtc_uid: String(input.agentUid),
    remote_rtc_uids: [String(input.userUid)],
    enable_string_uid: false,
    idle_timeout: 120,
  };
  const avatar = buildAvatarConfig(input.channel);
  if (avatar) baseProperties.avatar = avatar;

  if (pipelineId) {
    return {
      name,
      pipeline_id: pipelineId,
      properties: baseProperties,
    };
  }

  const llmApiKey = process.env.AGORA_LLM_API_KEY || process.env.OPENAI_API_KEY;
  const asrParams = optionalJsonEnv("AGORA_ASR_PARAMS_JSON");

  if (!llmApiKey) {
    const properties: JsonObject = {
      ...baseProperties,
      llm: defaultLlmConfig(),
      asr: {
        language: process.env.AGORA_ASR_LANGUAGE || "pt-BR",
      },
    };

    if (configuredTtsVendor && ttsParams) {
      properties.tts = {
        vendor: configuredTtsVendor,
        params: ttsParams,
      };
    }

    return {
      name,
      preset,
      properties,
    };
  }

  const asr: JsonObject = {
    language: process.env.AGORA_ASR_LANGUAGE || "pt-BR",
  };
  if (process.env.AGORA_ASR_VENDOR) asr.vendor = process.env.AGORA_ASR_VENDOR;
  if (asrParams) asr.params = asrParams;

  return {
    name,
    properties: {
      ...baseProperties,
      llm: {
        url: process.env.AGORA_LLM_URL || "https://api.openai.com/v1/chat/completions",
        api_key: llmApiKey,
        ...defaultLlmConfig(),
        params: {
          model: process.env.AGORA_LLM_MODEL || "gpt-4o-mini",
        },
      },
      tts: {
        vendor: configuredTtsVendor || "microsoft",
        params: ttsParams,
      },
      asr,
    },
  };
}

export async function callAgora(path: string, init: RequestInit, agentToken: string) {
  const response = await fetch(`${AGORA_API_BASE}/projects/${requiredEnv("AGORA_APP_ID")}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: agoraAuthHeader(agentToken),
      ...(init.headers || {}),
    },
    cache: "no-store",
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = typeof data === "object" && data ? JSON.stringify(data) : text;
    throw new Error(`Agora API ${response.status}: ${detail}`);
  }

  return data;
}
