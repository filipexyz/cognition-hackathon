import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_AGENT_UID, callAgora, createConvoAIToken } from "@/lib/agora";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { agentId?: string; channel?: string; agentUid?: number };
    if (!body.agentId || !body.channel) {
      return NextResponse.json({ error: "agentId and channel are required" }, { status: 400 });
    }

    const agentToken = createConvoAIToken(body.channel, Number(body.agentUid || DEFAULT_AGENT_UID));
    const result = await callAgora(
      `/agents/${encodeURIComponent(body.agentId)}/leave`,
      { method: "POST", body: JSON.stringify({}) },
      agentToken,
    );

    return NextResponse.json(result || { status: "STOPPING" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to stop Agora agent" },
      { status: 400 },
    );
  }
}
