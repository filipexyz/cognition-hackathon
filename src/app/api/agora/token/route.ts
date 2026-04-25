import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_USER_UID, createRtcToken } from "@/lib/agora";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { channel?: string; uid?: number };
    const channel = body.channel || `prox-${Date.now()}`;
    const uid = Number(body.uid || DEFAULT_USER_UID);

    return NextResponse.json(createRtcToken(channel, uid));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create Agora token" },
      { status: 400 },
    );
  }
}
