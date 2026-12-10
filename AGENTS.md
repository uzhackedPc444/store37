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

## Store application architecture
- Keep private store pages under the integration-managed authenticated layout; enforce owner role and first-password-change status again in database policies and actions.
- Use PostgreSQL transaction functions for all stock and financial writes, with ordered row locks and immutable cost snapshots, so concurrent sales cannot oversell or partially post.
- Fetch aggregate dashboard metrics in the database and bound detail lists; never calculate store-wide totals from a paginated client list.
- Keep reusable store UI, domain types, and query options in focused store modules; each navigation surface owns a distinct route and metadata.
- Keep generated identifiers machine-readable with proven QR, barcode, and scanner libraries; print only labels or reports through print-specific CSS.
- Share camera decode hints and product-code matching in the store scanning module so QR and barcode inputs behave identically in scanner and POS.
- Close forgiven debts through an audited write-off field under the sale-then-debt lock order; subtract it from live balances without recording cash or deleting payments.
- Package downloadable Android source as an HTTPS Capacitor wrapper with native camera permission and branded launcher assets; this reuses the published store without duplicating its private backend or credentials.
- Keep theme and text-size choices per device in the store appearance module, applied by the root boot script before paint so pages never flash the wrong theme.
- Print labels and receipts through an isolated iframe after codes finish rendering, so the app and dialogs never leak into the printout.
- Translate UI through the store i18n module keyed by the Uzbek Latin source text; Cyrillic is transliterated automatically so only Russian and English need dictionary entries.

- Serve public single-product passports through a bounded allowlisted SQL RPC; keep product-table owner policies and all private cost/financial fields unchanged.
- Encode deployed-origin passport URLs in new QR labels and share URL extraction with scanner/POS; preserve legacy raw identifiers.
- Keep the uploaded favicon only in public/favicon.png, independent of app branding.
