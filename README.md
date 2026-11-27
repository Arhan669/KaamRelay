# Awaaz He Pehchan — Never Travel for Nothing

A two-sided, voice-first healthcare availability prototype for rural India. **All five facilities, distances, availability and bookings are synthetic demonstration data. This is not an official government service or medical advice.** In an emergency, seek immediate care / call 112; do not wait for availability checks.

## Implemented
- Live microphone / WebRTC conversations, streaming captions, spoken answers and model-driven code-switching. The default is listener-first: detect the first spoken sentence's language, answer in the same language, and ask for the preferred language if uncertain.
- General questions and pan-India presentation without loading a nationwide hospital directory. All 22 scheduled Indian languages plus English are selectable, experimental and not field-validated; Marathi, Hindi and Gujarati remain priority evaluation languages.
- Facility sources, timestamps, confirmed/outdated/unknown states; 24-hour freshness requirement.
- Authenticated persistent appointment proposals and explicit confirmation; database-enforced slot validation, capacity, durable deduplication and replacement of unconfirmed proposals.
- Assigned staff can prepare/confirm general physician availability changes; affected appointments are marked changed, notifications are persisted, and open patient screens refresh through live updates.
- Language coverage for 22 languages with real corpus register counts and no fabricated accuracy.
- Impact page separating stored demo booking counts from pilot targets.

## Setup
Use Bun 1.3+ / Node 22+. Install with `bun install`, then `bun run dev --host 0.0.0.0 --port 8080`. Tests: `bunx vitest run --maxWorkers=2`.

Lovable Cloud provisions the PostgreSQL database and auth. The checked-in migrations under `drizzle/migrations` define schema, policies and demo seeds; apply migrations through Lovable, not manually editing the managed journal. Public facility reads are RLS-scoped; appointments and notifications are owner-only. Server confirmation functions validate assigned staff membership again before each change. No public role assignment endpoint exists.

## Environment
Managed by Lovable Secrets; never commit values:
- `LOVABLE_API_KEY`: server-only AI Gateway credentials, automatic SDK authentication.
- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`: server database connection.
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`: generated browser public configuration.
No service-role key is needed for ordinary patient/staff operations. Google and Lovable OAuth plus email/password sign-in are enabled. Email signup requires confirmation. Password reset returns to `/reset-password`.

## Authorized staff setup
The project owner assigns an existing authenticated account to a synthetic facility using the managed database tools by adding `user_id`, `facility_id` and `role='staff'` to `public.user_roles`. Never assign roles from client metadata or allow self-service grants. Assign `nasrapur` for the signature demonstration. Without assignment, the staff page correctly blocks changes.

## Signature live demonstration
1. Sign in as a patient. Start the microphone in Marathi and ask “उद्या जवळच्या दवाखान्यात डॉक्टर आहेत का?”
2. The assistant looks up current database data, explains the nearest Velhe facility is unavailable and offers the available Nasrapur alternative.
3. Ask for tomorrow at 10:30 AM. The assistant prepares a stored proposal, reads back exact details, then asks for confirmation. Say “होय करा”. Verify the saved record under My appointments. All speech explicitly describes demonstration data.
4. In another signed-in session with an assigned staff account, open Hospital workspace and choose Hindi or Gujarati. Ask to mark the assigned Nasrapur general physician unavailable. Confirm after the read-back.
5. Check the patient appointment status and notification. Repeating confirmation reuses the stored operation; it does not duplicate writes.

Voice credentials are sent only over the same-origin app control socket, never to a third-party page. The gateway model defaults are `openai/gpt-live-1.1` and `openai/gpt-6.1-sol`. Use the shared hook, native relay, server-owned run IDs, transcript revision guards, business proposals, heartbeat and Stop lifecycle. Calls use workspace credits; initialization has a 15-second voice minimum. Stop silences media immediately while waiting briefly for final usage.

## Dataset infrastructure / integrations still pending
### Location checks and medical references
The facility screen checks an area name or six-digit Indian PIN code against existing records. PIN codes cannot start with zero. Existing facilities have no verified postal codes; these remain NULL, so a PIN query correctly returns no records rather than inventing location coverage. Distances remain synthetic distances from Velhe, not distances from the entered location. Google Maps setup was skipped and nationwide discovery is deferred until the owner connects it.

Voice facility lookups ask for an area/PIN before checking records. Public medical answers are grounded in three curated WHO topic summaries (hypertension, diabetes and diarrhoeal disease), reviewed on 27 November 2026, with links shown on the patient screen. The same sources enter live and delegated medical instructions. Other topics explicitly lack reviewed source coverage. This is reference grounding, not model training or clinical validation. No private patient data is used for training. Licensed owner-provided medical guidelines are still pending.

No BHASHINI or AI4Bharat connection is provisioned. No licensed speech recordings or translation corpora have been imported. The dataset register starts empty. The 22 selectable languages use experimental model-driven speech, not a guarantee of language or dialect reliability; transcription accuracy, field reliability and all impact outcomes are unmeasured. Real-time captioning is not a clinical transcript and may contain errors. General answers do not have live web search and must not be treated as verified current information.

Use `scripts/validate-corpus.ts` to validate and deduplicate a consented public text corpus manifest offline before licensing review. It does not import recordings or claim legal clearance. A future authenticated ingestion service, audio validation, consent-based correction collection and measured language benchmarks are pending. Never upload private patient records for training.

Pilot targets: 100 users / five facilities, 80% independent voice task completion, 30% fewer unsuccessful visits versus a measured baseline. These are ambitions, not results.

Real facility/provider agreements, location search, verified human telephone contacts, appointment provider integration, hours/diagnostic/closure updates, appointment cancellation, transport feeds, scheduled reminders and SMS are not implemented. In-app appointment change notifications are implemented. Before a real pilot, replace synthetic data through verified partnerships and complete accessibility, security, linguistic and consent review.

## Deployment and Docker
Publish through Lovable for the Cloudflare Worker deployment and real WebSocket handling. Docker provides a **local development environment only**, with the Vite voice upgrade adapter; it is not a production replacement for the Worker/managed Cloud deployment. Start with `docker compose up --build` after supplying the managed variables through a local ignored `.env`. Do not copy secrets into images. Republish after changing server secrets.
