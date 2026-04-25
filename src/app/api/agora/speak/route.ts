import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_AGENT_UID, callAgora, createConvoAIToken } from "@/lib/agora";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      agentId?: string;
      channel?: string;
      agentUid?: number;
      text?: string;
    };

    if (!body.agentId || !body.channel) {
      return NextResponse.json({ error: "agentId and channel are required" }, { status: 400 });
    }

    const agentToken = createConvoAIToken(body.channel, Number(body.agentUid || DEFAULT_AGENT_UID));
    const text =
      body.text ||
      "Oi. Estou aqui no canal do Agora. Vou continuar o intake do prox.city em portugues.";
    const result = await callAgora(
      `/agents/${encodeURIComponent(body.agentId)}/speak`,
      {
        method: "POST",
        body: JSON.stringify({
          text,
          priority: "INTERRUPT",
          interruptable: true,
        }),
      },
      agentToken,
    );

    console.info("[agora/speak]", {
      channel: body.channel,
      agentId: body.agentId,
      textLength: text.length,
    });

    return NextResponse.json(result || { status: "SPEAKING" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to make Agora agent speak" },
      { status: 400 },
    );
  }
}
