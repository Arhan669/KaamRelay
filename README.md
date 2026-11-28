# Awaaz He Pehchan — Never Travel for Nothing

My first AI project, built for the Scaler / Wispr Flow Voice AI Hackathon.

## Why I am building this

I want finding healthcare to feel like a conversation, not another form to fill in. Someone should be able to ask whether a doctor is available before spending time and money travelling to a clinic.

**Awaaz He Pehchan** is my attempt to make that possible through voice, especially for people in rural and semi-urban India who would rather speak in their own language than type into an English portal.

The goal is simple: **speak first, check before travelling, and confirm before booking.** This is a healthcare-access prototype, not a diagnosis service or an official government service.

## What I have built

- **Voice-first assistant:** microphone conversations, streamed captions and spoken replies. Automatic mode asks the model to identify the first sentence’s language and ask the user when unsure.
- **Indian-language choices:** English and 22 scheduled Indian languages are selectable. Speech support is experimental; language and dialect accuracy have not been field-tested.
- **Healthcare discovery:** area-name and six-digit Indian PIN-code matching against recorded facility locations, with source and freshness labels.
- **Appointment journey:** prepare a demonstration appointment, read back its details and save it only after explicit confirmation and sign-in.
- **Staff journey:** assigned staff can confirm availability changes; affected appointments receive in-app change notifications.
- **Medical references:** three curated WHO summaries cover hypertension, diabetes and diarrhoeal disease. This is source grounding, not model training or clinical validation.
- **Judge walkthrough:** `/demo` presents the intended patient-to-clinic-to-patient journey.

## Run it with Docker

Install Docker with Docker Compose, clone this public repository, then run from the project folder:

```bash
docker compose -f docker-compose.yml up --build
```

Open **http://localhost:8080** to see the app’s main screen. Stop it with `Ctrl+C`; remove the container with `docker compose -f docker-compose.yml down`.

**No `.env` file or private OpenAI/Google key is required to open the app.** Docker supplies the existing public demo connection. Internet access is needed to download dependencies and access hosted demonstration records and imagery. This is not a fully offline app.

Live AI voice requires authorized service access and is not guaranteed in a key-free local container. If its connection cannot be established, the voice panel reports an error; the ordinary app screens remain usable. Saving appointments needs sign-in, and staff changes also need an assigned staff role. The published voice journey still needs end-to-end verification.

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
bunx vitest run src/test/health-rules.test.ts src/test/app-routing.test.tsx --maxWorkers=2
```

## Technology and original work

React 19, TanStack Start, Tailwind CSS, Radix UI, Lovable Cloud for auth and persistent records, and a live AI audio relay.

The project includes custom healthcare rules, booking and staff confirmation flows, patient notifications, the live voice hook and relay, location matching, and medical-reference grounding. The voice hook and relay alone exceed 300 lines combined; generated files and starter UI components should not be counted as original hackathon work. Eligibility and work dates remain subject to the competition’s rules.

## Honest limits of this demonstration

- All five facilities, availability, distances and bookings are synthetic demonstration data, not real hospital bookings.
- Existing facilities have no verified postal codes. PIN searches therefore return no recorded matches rather than inventing nearby hospitals. Demonstration distances are not distances from the user’s entered location.
- Nationwide hospital discovery, real facility partnerships, SMS, transport feeds and licensed Indic speech corpora are not connected.
- The complete signed-in spoken booking → staff update → patient notification flow has not yet been verified end to end.
- No language accuracy, clinical validation or real-world impact is claimed. Pilot ambitions are targets, not measured results.
- General answers have no live web search. Medical answers outside the three reviewed topics lack curated source coverage.

**In an emergency, seek immediate care or call 112; 108 is an ambulance option where available. Do not wait for an availability check.**

## What I want to build next

Connect verified clinics, improve recorded location coverage, evaluate speech with consenting speakers, and test whether the product genuinely helps people avoid unsuccessful journeys. My first milestone is an honest, working voice-first demonstration—not a claim that the healthcare network is already nationwide.
