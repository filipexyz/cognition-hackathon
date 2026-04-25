import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_AGENT_UID,
  DEFAULT_USER_UID,
  buildAgentJoinBody,
  callAgora,
  createConvoAIToken,
} from "@/lib/agora";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { channel?: string; userUid?: number; agentUid?: number };
    if (!body.channel) {
      return NextResponse.json({ error: "channel is required" }, { status: 400 });
    }

    const input = {
      channel: body.channel,
      userUid: Number(body.userUid || DEFAULT_USER_UID),
      agentUid: Number(body.agentUid || DEFAULT_AGENT_UID),
    };

    const agentToken = createConvoAIToken(input.channel, input.agentUid);
    const joinBody = buildAgentJoinBody(input, agentToken);
    const agent = (await callAgora(
      "/join",
      {
        method: "POST",
        body: JSON.stringify(joinBody),
      },
      agentToken,
    )) as { agent_id: string; create_ts?: number; status: string };

    console.info("[agora/join]", {
      channel: input.channel,
      userUid: input.userUid,
      agentUid: input.agentUid,
      agentId: agent.agent_id,
      status: agent.status,
      preset: "preset" in joinBody ? joinBody.preset : undefined,
      hasPipeline: "pipeline_id" in joinBody,
      hasAvatar: Boolean((joinBody.properties as { avatar?: unknown }).avatar),
      hasTts: Boolean((joinBody.properties as { tts?: unknown }).tts),
    });

    return NextResponse.json({
      ...agent,
      agentUid: input.agentUid,
      userUid: input.userUid,
      channel: input.channel,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start Agora ConvoAI agent" },
      { status: 400 },
    );
  }
}
