import { NextRequest, NextResponse } from "next/server";
import { callAgora, createConvoAIToken, DEFAULT_AGENT_UID } from "@/lib/agora";
import { buildHybridDeal } from "@/lib/hybrid-deal";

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
    const history = (await callAgora(
      `/agents/${encodeURIComponent(agentId)}/history`,
      { method: "GET" },
      agentToken,
    )) as {
      agent_id: string;
      start_ts?: number;
      status: string;
      contents?: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const contents = history.contents || [];
    return NextResponse.json({
      ...history,
      contents,
      ...buildHybridDeal(contents),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to retrieve Agora history" },
      { status: 400 },
    );
  }
}
