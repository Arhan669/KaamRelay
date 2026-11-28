<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep docker-compose.yml as the single local Docker entry point with public demo connection defaults and no required env_file; judges must be able to open the app without private configuration.
- Keep healthcare reads in public RLS-scoped queries and consequential writes in authenticated confirmation RPCs; database transactions enforce authorization, deduplication, freshness and capacity.
- Use the shared Live voice hook and persistent relay for voice; preserve native delegation history, cancellation, heartbeat and final-usage draining.
- Keep dataset coverage and impact targets separate from measured results; only persisted and evaluated data may populate measured statistics.
- Match PIN codes only against recorded facility postal codes and disclose location coverage gaps; never infer proximity from demonstration distances.
- Ground medical speech in curated public source summaries shared by the live and delegated prompts; source grounding is not fine-tuning or clinical validation.
