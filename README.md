# KaamRelay AI — No Order Left Behind

My first AI project, built for the Scaler / Wispr Flow Voice AI Hackathon (theme: livelihood and small business).

## Why I am building this

A tailor gets an order for 100 school uniforms but can stitch only 40 before Friday. Today she either turns the order down or misses the deadline — while other skilled women nearby sit without work. Finding them means phone calls, WhatsApp forwards and guesswork about who is free and what to pay.

**KaamRelay** turns that lost order into shared income. The owner just *says* the problem in her own language. KaamRelay calculates the exact shortage, proposes a fair split among nearby verified workers who have the skill and free time, and each worker hears the pieces, pay and deadline in their language and says yes or no. If someone falls behind, the plan is recalculated — but nobody's work is moved without their agreement.

This is not a bookkeeping app, a marketplace or a chatbot. It is **voice-first order rescue**.

## What I have built

- **Voice command centre:** live microphone conversation with captions, spoken replies and a repeat button. Automatic mode detects the first sentence's language and asks when unsure. English and 22 Indian languages are selectable; Marathi, Hindi and Gujarati are the priority pilots.
- **Live order rescue board:** a bar showing completed, shared, still-makeable, delayed and at-risk pieces, updating live.
- **Matching engine (deterministic):** skill, quality level, worker's own rate within budget, free capacity before the deadline, current workload, same area and fair distribution (fewer recent jobs first, nobody takes more than half when others can help). AI explains; it never invents capacity or pay.
- **Consent everywhere:** every voice change is read back and saved only after a clear spoken yes. Offers count as covered only once a worker accepts. Delayed work is never reassigned automatically.
- **Worker dashboard:** offers, agreed work, capacity and earnings.
- **Impact and language dashboards:** measured counts from real records, kept separate from pilot targets; honest language coverage and dataset register.
- **Tests:** shortage, deadline, matching, fairness and confirmation rules in `src/test/kaam-rules.test.ts`.

## Run it with Docker

Install Docker with Docker Compose, clone this public repository, then run from the project folder:

```bash
docker compose -f docker-compose.yml up --build
```

Open **http://localhost:8080** to see the app’s main screen. Stop it with `Ctrl+C`; remove the container with `docker compose -f docker-compose.yml down`.

**No `.env` file or private OpenAI/Google key is required to open the app.** Docker supplies the existing public demo connection. Internet access is needed to download dependencies and access hosted demonstration records and imagery. This is not a fully offline app.

Live AI voice requires authorized service access and is not guaranteed in a key-free local container. If its connection cannot be established, the voice panel reports an error; the ordinary app screens remain usable. Saving orders and work shares needs sign-in. The published voice journey still needs end-to-end verification.

Docker runs the local development server with its voice connection adapter. It is a judging/development setup, not a replacement for the managed production deployment.

## Optional environment configuration

`.env.example` documents the public connection variables with placeholders. Docker already has working public demo defaults, so **do not copy the placeholders into `.env` just to start it**. To use your own configured backend, replace all four placeholders with valid public connection values first. Public connection keys are not private AI credentials; access restrictions are enforced by the backend.

Never commit private credentials or put them in browser-exposed `VITE_*` variables. Private AI credentials are managed separately for the hosted deployment.

## Run without Docker

Use Bun 1.3+ and configure the public connection variables if not using the existing managed environment:

```bash
bun install --frozen-lockfile
bun run dev --host 0.0.0.0 --port 8080
```

Run the focused tests:

```bash
bunx vitest run src/test/kaam-rules.test.ts src/test/app-routing.test.tsx --maxWorkers=2
```

## Technology and original work

React 19, TanStack Start, Tailwind CSS, Radix UI, Lovable Cloud for auth and persistent records, and a live AI audio relay.

The project includes the order-rescue matching rules, consent RPCs, live rescue board, worker dashboard, voice tool and the live voice hook and relay. The voice hook and relay alone exceed 300 lines combined; generated files and starter UI components should not be counted as original hackathon work. Eligibility and work dates remain subject to the competition’s rules.

## Honest limits of this demonstration

- The ten workers and the sample order are synthetic. Sample workers cannot speak for themselves, so the signed-in owner records their replies.
- Language support is model-based and not field-tested. BHASHINI, AI4Bharat and licensed speech corpora are not connected yet.
- The full spoken rescue (order → offers → acceptance → delay → recovery) has not been verified end to end by voice.
- Pilot goals are targets, not measured results.

## What I want to build next

Real workers answering offers by phone call or WhatsApp voice note, self-help group partnerships in Pune and Surat, and a consented correction loop to improve regional work vocabulary.
