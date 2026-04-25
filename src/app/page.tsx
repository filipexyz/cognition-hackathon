"use client";

import { useMemo, useRef, useState } from "react";
import type {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
  UID,
} from "agora-rtc-sdk-ng";
import type { AgentHistoryMessage } from "@/lib/agora";
import type { DealCard, HybridProfile } from "@/lib/hybrid-deal";

type StepState = "idle" | "loading" | "ready" | "error";

type TokenPayload = {
  appId: string;
  channel: string;
  uid: number;
  token: string;
};

type JoinPayload = {
  agent_id: string;
  agentUid: number;
  userUid: number;
  channel: string;
  status: string;
};

type HistoryPayload = {
  contents: AgentHistoryMessage[];
  profile: HybridProfile;
  deal: DealCard;
};

const USER_UID = Number(process.env.NEXT_PUBLIC_AGORA_USER_UID || 1002);

function initialChannel() {
  return `prox-${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
}

function statusLabel(status: StepState) {
  if (status === "ready") return "ok";
  if (status === "loading") return "rodando";
  if (status === "error") return "erro";
  return "pendente";
}

export default function Home() {
  const [channel, setChannel] = useState(initialChannel);
  const [rtcStatus, setRtcStatus] = useState<StepState>("idle");
  const [agentStatus, setAgentStatus] = useState<StepState>("idle");
  const [historyStatus, setHistoryStatus] = useState<StepState>("idle");
  const [connectionState, setConnectionState] = useState("offline");
  const [agentId, setAgentId] = useState("");
  const [agentUid, setAgentUid] = useState(1001);
  const [runtimeStatus, setRuntimeStatus] = useState("");
  const [remoteDisplayUid, setRemoteDisplayUid] = useState<UID | null>(null);
  const [agentPresent, setAgentPresent] = useState(false);
  const [agentVideoActive, setAgentVideoActive] = useState(false);
  const [messages, setMessages] = useState<AgentHistoryMessage[]>([]);
  const [profile, setProfile] = useState<HybridProfile | null>(null);
  const [deal, setDeal] = useState<DealCard | null>(null);
  const [error, setError] = useState("");
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [events, setEvents] = useState<string[]>([]);

  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const audioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const videoTrackRef = useRef<ICameraVideoTrack | null>(null);
  const localVideoRef = useRef<HTMLDivElement | null>(null);
  const agentVideoRef = useRef<HTMLDivElement | null>(null);

  const agentLevel = useMemo(() => levels[String(agentUid)] || 0, [agentUid, levels]);
  const remoteDisplayLevel = useMemo(
    () => (remoteDisplayUid ? levels[String(remoteDisplayUid)] || 0 : agentLevel),
    [agentLevel, levels, remoteDisplayUid],
  );
  const userLevel = useMemo(() => levels[String(USER_UID)] || 0, [levels]);

  function pushEvent(message: string) {
    const time = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setEvents((previous) => [`${time} ${message}`, ...previous].slice(0, 8));
  }

  async function joinRtc() {
    setError("");
    setRtcStatus("loading");
    pushEvent(`rtc: pedindo token para ${channel}`);

    try {
      const tokenResponse = await fetch("/api/agora/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, uid: USER_UID }),
      });
      const tokenPayload = (await tokenResponse.json()) as TokenPayload & { error?: string };
      if (!tokenResponse.ok) throw new Error(tokenPayload.error || "Falha ao gerar token RTC");

      const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      clientRef.current = client;

      client.enableAudioVolumeIndicator();
      client.on("connection-state-change", (curState) => {
        setConnectionState(curState);
        pushEvent(`rtc: connection ${curState}`);
      });
      client.on("user-joined", (user) => {
        if (String(user.uid) !== String(USER_UID)) {
          setAgentPresent(true);
          setRemoteDisplayUid(user.uid);
          pushEvent(`rtc: remoto entrou uid ${String(user.uid)}`);
        }
      });
      client.on("user-left", (user) => {
        if (String(user.uid) !== String(USER_UID)) {
          setAgentPresent(false);
          setAgentVideoActive(false);
          pushEvent(`rtc: remoto saiu uid ${String(user.uid)}`);
        }
      });
      client.on("user-unpublished", (user, mediaType) => {
        if (String(user.uid) !== String(USER_UID) && mediaType === "video") {
          setAgentVideoActive(false);
          pushEvent(`rtc: remoto unpublish ${mediaType} uid ${String(user.uid)}`);
        }
      });
      client.on("volume-indicator", (volumes) => {
        const next: Record<string, number> = {};
        for (const item of volumes) {
          next[String(item.uid)] = item.level;
        }
        setLevels(next);
      });
      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        pushEvent(`rtc: remoto publish ${mediaType} uid ${String(user.uid)}`);
        if (String(user.uid) !== String(USER_UID)) {
          setAgentPresent(true);
          setRemoteDisplayUid(user.uid);
        }
        if (mediaType === "audio") user.audioTrack?.play();
        if (mediaType === "video" && String(user.uid) !== String(USER_UID) && agentVideoRef.current) {
          user.videoTrack?.play(agentVideoRef.current);
          setAgentVideoActive(true);
        }
      });

      await client.join(tokenPayload.appId, tokenPayload.channel, tokenPayload.token, tokenPayload.uid);
      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      audioTrackRef.current = audioTrack;
      videoTrackRef.current = videoTrack;
      await client.publish([audioTrack, videoTrack]);
      pushEvent("rtc: camera + microfone publicados");

      if (localVideoRef.current) {
        videoTrack.play(localVideoRef.current);
      }

      setRtcStatus("ready");
    } catch (caught) {
      setRtcStatus("error");
      setError(caught instanceof Error ? caught.message : "Erro ao entrar no RTC");
      pushEvent("rtc: erro ao entrar");
    }
  }

  async function startAgent() {
    setError("");
    setAgentStatus("loading");
    pushEvent("convoai: iniciando agente");

    try {
      const response = await fetch("/api/agora/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, userUid: USER_UID, agentUid }),
      });
      const payload = (await response.json()) as JoinPayload & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha ao iniciar agente ConvoAI");

      setAgentId(payload.agent_id);
      setAgentUid(payload.agentUid);
      setRuntimeStatus(payload.status);
      setAgentPresent(true);
      setAgentStatus("ready");
      pushEvent(`convoai: join ${payload.status} ${payload.agent_id}`);

      await fetch("/api/agora/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: payload.agent_id,
          channel,
          agentUid: payload.agentUid,
          text:
            "Oi, eu sou o agente de intake do prox.city. Vou fazer quatro perguntas rapidas. Primeiro: o que voce sabe fazer muito bem?",
        }),
      }).catch(() => null);
      pushEvent("convoai: fala inicial enviada");
    } catch (caught) {
      setAgentStatus("error");
      setError(caught instanceof Error ? caught.message : "Erro ao iniciar agente");
      pushEvent("convoai: erro no join");
    }
  }

  async function loadHistory() {
    if (!agentId) return;
    setError("");
    setHistoryStatus("loading");

    try {
      const params = new URLSearchParams({
        agentId,
        channel,
        agentUid: String(agentUid),
      });
      const response = await fetch(`/api/agora/history?${params.toString()}`);
      const payload = (await response.json()) as HistoryPayload & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha ao buscar historico");

      setMessages(payload.contents || []);
      setProfile(payload.profile);
      setDeal(payload.deal);
      setHistoryStatus("ready");
    } catch (caught) {
      setHistoryStatus("error");
      setError(caught instanceof Error ? caught.message : "Erro ao buscar historico");
    }
  }

  async function queryAgent() {
    if (!agentId) return;
    setError("");

    try {
      const params = new URLSearchParams({
        agentId,
        channel,
        agentUid: String(agentUid),
      });
      const response = await fetch(`/api/agora/query?${params.toString()}`);
      const payload = (await response.json()) as { status?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha ao consultar agente");
      setRuntimeStatus(payload.status || "unknown");
      pushEvent(`convoai: status ${payload.status || "unknown"}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao consultar agente");
      pushEvent("convoai: erro no status");
    }
  }

  async function forceSpeak() {
    if (!agentId) return;
    setError("");

    try {
      const response = await fetch("/api/agora/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId, channel, agentUid }),
      });
      const payload = (await response.json()) as { status?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha ao forcar fala");
      setRuntimeStatus(payload.status || "SPEAKING");
      pushEvent("convoai: speak enviado");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao forcar fala");
      pushEvent("convoai: erro no speak");
    }
  }

  async function leaveAll() {
    setError("");
    try {
      if (agentId) {
        await fetch("/api/agora/leave", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agentId, channel, agentUid }),
        }).catch(() => null);
      }

      audioTrackRef.current?.close();
      videoTrackRef.current?.stop();
      videoTrackRef.current?.close();
      audioTrackRef.current = null;
      videoTrackRef.current = null;

      await clientRef.current?.leave();
      clientRef.current = null;

      setRtcStatus("idle");
      setAgentStatus("idle");
      setHistoryStatus("idle");
      setConnectionState("offline");
      setAgentPresent(false);
      setAgentVideoActive(false);
      setRemoteDisplayUid(null);
      setAgentId("");
      setRuntimeStatus("");
      pushEvent("rtc: sala encerrada");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao sair da sala");
      pushEvent("rtc: erro ao encerrar");
    }
  }

  function copyHandoff() {
    if (!deal?.handoffPrompt) return;
    navigator.clipboard.writeText(deal.handoffPrompt).catch(() => null);
  }

  return (
    <main className="shell">
      <section className="stage">
        <div className="stageHeader">
          <h1 className="brand">prox.city</h1>
          <p className="subtitle">
            ConvoAI em evidencia: o humano entra por camera/mic, mas a experiencia gira em torno do
            agente de intake.
          </p>
        </div>

        <div className="videoWrap">
          <div className="videoTile agentStageTile">
            <div ref={agentVideoRef} className="videoTarget" />
            {!agentVideoActive && (
              <div className="agentPresence">
                <div className="agentOrb" style={{ transform: `scale(${1 + agentLevel / 80})` }}>
                  AI
                </div>
                <strong>ConvoAI intake agent</strong>
                <span>
                  {agentPresent ? "ouvindo na sala Agora RTC" : "aguardando /join do agente"} · volume{" "}
                  {remoteDisplayLevel}
                </span>
              </div>
            )}
            <span className="tileLabel">
              ConvoAI {remoteDisplayUid ? `remote UID ${String(remoteDisplayUid)}` : `UID ${agentUid}`}
            </span>
            <div className="localPip">
              <div ref={localVideoRef} className="videoTarget" />
              {rtcStatus !== "ready" && <div className="videoEmpty pipEmpty">camera off</div>}
              <span className="pipLabel">voce · UID {USER_UID}</span>
            </div>
          </div>
        </div>

        <div className="agentTile">
          <div className="agentAvatar">AI</div>
          <div className="agentMeta">
            <strong>ConvoAI agent UID {agentUid}</strong>
            <span>
              {agentVideoActive
                ? "publicando video remoto"
                : agentPresent
                  ? "presente por voz"
                  : "aguardando /join"}{" "}
              · volume {remoteDisplayLevel}
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panelHeader">
          <h2 className="brand">Voice-to-Devin Deal</h2>
          <p className="subtitle">
            Escopo fechado: video + audio no RTC, agente de voz no canal, history alimentando perfil e
            deal.
          </p>
        </div>

        <div className="controls">
          <div className="controlGrid">
            <input
              aria-label="Agora channel"
              value={channel}
              onChange={(event) => setChannel(event.target.value)}
              disabled={rtcStatus === "ready"}
            />
            <button
              onClick={() => setChannel(initialChannel())}
              disabled={rtcStatus === "ready"}
              type="button"
            >
              novo canal
            </button>
          </div>

          <div className="buttonRow">
            <button className="primary" onClick={joinRtc} disabled={rtcStatus === "loading" || rtcStatus === "ready"}>
              entrar com video
            </button>
            <button
              className="secondary"
              onClick={startAgent}
              disabled={rtcStatus !== "ready" || agentStatus === "loading" || Boolean(agentId)}
            >
              iniciar ConvoAI
            </button>
            <button onClick={loadHistory} disabled={!agentId || historyStatus === "loading"}>
              puxar history
            </button>
            <button onClick={queryAgent} disabled={!agentId}>
              status agente
            </button>
            <button onClick={forceSpeak} disabled={!agentId}>
              forcar fala
            </button>
            <button onClick={leaveAll} disabled={rtcStatus === "idle" && !agentId}>
              encerrar
            </button>
          </div>

          <div className="statusGrid">
            <div className="statusCard">
              <span>RTC</span>
              <strong>{statusLabel(rtcStatus)} · {connectionState}</strong>
            </div>
            <div className="statusCard">
              <span>ConvoAI</span>
              <strong>{runtimeStatus || agentId || statusLabel(agentStatus)}</strong>
            </div>
            <div className="statusCard">
              <span>Voz</span>
              <strong>user {userLevel} · agent {agentLevel}</strong>
            </div>
          </div>

          {error && <div className="statusCard warning">{error}</div>}
          <div className="eventLog">
            {events.length === 0 ? (
              <span>eventos RTC aparecem aqui</span>
            ) : (
              events.map((event) => <span key={event}>{event}</span>)
            )}
          </div>
        </div>

        <div className="section">
          <h3 className="sectionTitle">Historico ConvoAI</h3>
          <div className="history">
            {messages.length === 0 ? (
              <div className="message">
                <strong>sistema</strong>
                Use o agente por voz e clique em puxar history.
              </div>
            ) : (
              messages.map((message, index) => (
                <div className="message" key={`${message.role}-${index}`}>
                  <strong>{message.role}</strong>
                  {message.content}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="section">
          <h3 className="sectionTitle">Perfil hibrido</h3>
          <div className="card">
            {profile ? (
              <>
                <span className="eyebrow">intent</span>
                <p>{profile.intent}</p>
                <span className="eyebrow">skills</span>
                <p>{profile.skills.join(", ")}</p>
                <span className="eyebrow">delegavel</span>
                <p>{profile.machineDelegation.join(", ")}</p>
                <span className="eyebrow">HITL</span>
                <p>{profile.humanConstraints.join(" · ")}</p>
              </>
            ) : (
              <p className="subtitle">O perfil aparece quando o history voltar do agente.</p>
            )}
          </div>
        </div>

        <div className="section">
          <h3 className="sectionTitle">Deal humano + Devin</h3>
          {deal ? (
            <>
              <div className="card">
                <span className="eyebrow">match score {deal.score}</span>
                <h4>{deal.opportunity.title}</h4>
                <p>{deal.opportunity.context}</p>
              </div>
              <div className="dealGrid" style={{ marginTop: 10 }}>
                <div className="card">
                  <span className="eyebrow">humano faz</span>
                  <p>{deal.humanDoes.join(" · ")}</p>
                </div>
                <div className="card">
                  <span className="eyebrow">Devin faz</span>
                  <p>{deal.devinDoes.join(" · ")}</p>
                </div>
                <div className="card">
                  <span className="eyebrow">humano revisa</span>
                  <p>{deal.humanReviews.join(" · ")}</p>
                </div>
              </div>
              <div className="buttonRow">
                <button className="primary" onClick={copyHandoff}>
                  copiar handoff Devin
                </button>
              </div>
              <pre className="handoff">{deal.handoffPrompt}</pre>
            </>
          ) : (
            <div className="card">
              <p className="subtitle">O deal aparece depois do primeiro history.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
