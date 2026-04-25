# prox.city

**prox.city** is a human-in-the-loop orchestration platform for assembling the right people around a problem.

Instead of acting like a generic freelancer marketplace, this hackathon MVP shows a more structured flow:

```text
voice/video intake -> profile -> match -> deal approval -> Devin handoff
```

The core idea is simple: when humans and AI agents need to solve real work, the hardest part is not automation. It is finding the right person, preserving human context, and turning intent into executable work.

## What We Built

This repository contains the hackathon MVP for that flow.

A participant joins a live Agora room, talks to an agent, gets turned into a structured hybrid profile, is matched to an opportunity, and receives a clear deal showing:

- what the human should do
- what Devin should do
- what still needs human review

## Demo Flow

1. Join an Agora RTC room with camera and microphone
2. Start the ConvoAI agent in the same channel
3. Run the intake conversation in Portuguese
4. Pull the conversation history
5. Generate a hybrid profile from the intake
6. Match the person to a seeded opportunity
7. Produce a deal card with human work, Devin work, and human review
8. Copy the Devin handoff prompt

## Why This Matters

Today, finding the right people to solve a problem is still fragmented and manual.

People search through communities, forms, LinkedIn, Slack threads, marketplaces, and memory. AI agents can automate many steps, but they still lack a clean way to bring the right humans into the loop.

prox.city explores that missing layer:

- human-aware intake
- structured capability discovery
- hybrid team formation
- clear division of work between humans and AI agents

## What Works Right Now

- Agora RTC video + audio client
- server-side Agora token generation
- ConvoAI agent lifecycle via `/join`, `/history`, `/query`, `/speak`, and `/leave`
- Anam avatar configuration support
- ElevenLabs TTS configuration support
- profile and hybrid deal generation from ConvoAI history
- visual RTC event log for debugging remote media publication

## Stack

- Next.js App Router
- React
- TypeScript
- `agora-rtc-sdk-ng`
- `agora-agent-server-sdk`

## Local Setup

Install dependencies:

```bash
npm install
```

Create your local environment file:

```bash
cp .env.example .env.local
```

Minimum required variables:

```env
AGORA_APP_ID=
AGORA_APP_CERTIFICATE=
```

Optional providers used by the current demo path:

```env
AGORA_AVATAR_VENDOR=anam
AGORA_AVATAR_API_KEY=
AGORA_AVATAR_ID=
AGORA_AVATAR_UID=1003
AGORA_AVATAR_SAMPLE_RATE=24000

AGORA_TTS_VENDOR=elevenlabs
AGORA_TTS_PARAMS_JSON={...}
```

Run locally:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Validation

```bash
npm run lint
npm run build
```

`npm run lint` currently behaves like a TypeScript validation step (`tsc --noEmit`).

## Project Structure

- `src/app/page.tsx` — main RTC / ConvoAI demo UI
- `src/app/api/agora/token/route.ts` — RTC token generation
- `src/app/api/agora/join/route.ts` — starts the ConvoAI agent
- `src/app/api/agora/history/route.ts` — retrieves conversation history and builds the deal
- `src/app/api/agora/query/route.ts` — runtime status debug
- `src/app/api/agora/speak/route.ts` — forced TTS debug
- `src/app/api/agora/leave/route.ts` — stops the agent
- `src/lib/agora.ts` — Agora auth and join payload helpers
- `src/lib/hybrid-deal.ts` — profile, opportunity, and deal logic

## Not In Scope For This MVP

To keep the demo focused, this repository does **not** try to solve everything.

Out of scope for the hackathon cut:

- generic marketplace features
- complex multi-user coordination
- recording pipelines
- RTM chat
- translation
- fairness auditor / simulator mode as the main product
- non-essential infra complexity

The hackathon cut is intentionally narrow:

```text
Agora RTC + ConvoAI intake -> profile -> hybrid deal -> Devin handoff
```

## Pitch Line

**prox.city helps humans and AI agents assemble the right team to solve a problem, turning live voice intake into a structured deal and executable handoff.**
