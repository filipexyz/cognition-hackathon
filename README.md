# prox.city

**prox.city** is a platform where agents and humans can hire and orchestrate people on demand to solve complex, multi-step problems.

Through live voice/video intake with Agora, prox.city understands the problem, breaks the work into smaller parts, identifies the skills required, finds the right people for each step, assembles the ideal temporary team, and tracks execution end to end.

Agents do not just find people. They can contact them, coordinate them, and pay for execution.

That unlocks simple tasks, like reviewing a pitch or creating artwork, and more complex operations, like assembling a temporary team to organize an event, run a campaign, or deliver a project that needs multiple specialists.

## Core Thesis

When a human or agent needs to solve something too large for one person, **prox.city assembles and orchestrates the right team to deliver the solution from start to finish.**

## Hackathon MVP

This repository contains the hackathon cut of that thesis.

The MVP focuses on proving the first critical loop:

```text
Agora voice/video intake -> structured problem/profile -> skill + opportunity match -> hybrid deal -> Devin handoff
```

The full product vision includes recruiting, coordinating, and paying people. The current demo proves the intake and orchestration foundation that makes that possible.

## Demo Flow

1. A participant joins an Agora RTC room with camera and microphone.
2. A ConvoAI agent joins the same channel.
3. The agent runs a short intake conversation in Portuguese.
4. The platform turns the conversation into a structured profile/problem context.
5. The app matches the person/problem to a seeded opportunity.
6. A hybrid deal card shows:
   - what the human should do;
   - what Devin should do;
   - what still needs human review.
7. The generated handoff prompt can be copied to Devin.

## Why This Matters

Today, solving multi-step work is still fragmented.

People search through friends, communities, LinkedIn, WhatsApp groups, Slack threads, agencies, freelancer marketplaces, and memory. Even when the right people exist, the process of finding, briefing, coordinating, and following up with them is slow and lossy.

AI agents can automate pieces of execution, but complex work still depends on human judgment, taste, local context, trust, and specialist skill.

prox.city explores the missing layer between intent and delivery:

- understand the real problem through voice/video intake;
- decompose work into smaller executable steps;
- identify the skills needed;
- find humans and agents suited for each step;
- assemble a temporary team;
- keep humans in the loop for approval and review;
- hand off machine-executable parts to agents like Devin.

## What Works Right Now

- Agora RTC video + audio client.
- Server-side Agora token generation.
- ConvoAI agent lifecycle via `/join`, `/history`, `/query`, `/speak`, and `/leave`.
- Anam avatar configuration support.
- ElevenLabs TTS configuration support.
- Profile and hybrid deal generation from ConvoAI history.
- Seeded opportunity matching.
- Devin handoff prompt generation.
- Visual RTC event log for debugging remote media publication.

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

The product vision includes team assembly, outreach, coordination, payments, and execution tracking. The hackathon cut keeps the working scope narrow.

Out of scope for this repository:

- real payments;
- real contact automation;
- production marketplace workflows;
- complex multi-user coordination;
- recording pipelines;
- RTM chat;
- translation;
- full project management;
- fairness auditor / simulator mode as the main product;
- non-essential infra complexity.

## Pitch Line

**prox.city lets humans and agents solve work too large for one person by assembling, briefing, and orchestrating the right temporary team from intake to execution.**
