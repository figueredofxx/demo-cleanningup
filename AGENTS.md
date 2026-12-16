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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Home Services architecture
- Keep business data in `src/data/businesses/*.json`, discovered by Vite glob and validated with the shared Zod schema, so adding clients needs no route edits.
- Use `BusinessSite` as the shared landing page and `/demo/$slug` as the business route; keep business-specific content out of layout code.
- Demo quote controls are disabled previews and never submit; production points to a client-configured HTTPS quote page or verified direct contacts, avoiding fake delivery and unnecessary persistence.
- Keep the bulk CLI schema-compatible and validate the full proposed batch before writing; object patches merge while arrays replace to make changes predictable.
- Maintain semantic CSS tokens and four theme presets in `src/styles.css`; brand overrides use oklch values to preserve the design system.
- The universal template has 20 module keys, with fixed chrome controlled by `sections.enabled`/`hidden` and body modules ordered by `sections.order`; data availability always overrides forced visibility to prevent empty or misleading sections.
- Optional module rendering lives in `universal-sections.tsx`; before/after, portfolio and team require non-illustrative images, and special offers render only inside their UTC validity interval to preserve integrity.
