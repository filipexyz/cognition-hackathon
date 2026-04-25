import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_AGENT_UID, callAgora, createConvoAIToken } from "@/lib/agora";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");
    const channel = searchParams.get("channel");
    const agentUid = Number(searchParams.get("agentUid") || DEFAULT_AGENT_UID);

    if (!agentId || !channel) {
      return NextResponse.json({ error: "agentId and channel are required" }, { status: 400 });
    }

    const agentToken = createConvoAIToken(channel, agentUid);
    const result = await callAgora(
      `/agents/${encodeURIComponent(agentId)}`,
      { method: "GET" },
      agentToken,
    );

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to query Agora agent" },
      { status: 400 },
    );
  }
}
