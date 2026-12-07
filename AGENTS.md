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

- Legacy Cloudflare Pages Functions live in `src/server/legacy/*` and are exposed via thin server routes under `src/routes/api/public/*`; they read config from `process.env` — keeps original Feishu/staff-token logic intact.
- tsconfig strict-index flags are relaxed because the imported app code was written without them.
- Self-host target is Cloudflare Pages: CI builds with `NITRO_PRESET=cloudflare_pages` (honored only outside the Lovable sandbox) and deploys `dist/` via `wrangler pages deploy`; vite.config stays untouched so Lovable preview/publish keep working.
- CI uses bun (`bun install --frozen-lockfile`) because the repo only has bun.lock.
- Secrets only via `wrangler pages secret put`; wrangler.jsonc `vars` hold public Feishu ids, pointed at the TEST table until the owner approves the switch.
- **Read `HANDOVER.md` before making changes.** It has the full status: what is already
  done (deployment is live at https://jiangangchong-app-v2.pages.dev, all 253 acceptance
  assertions green), the frozen constraints, the Feishu TEST table ids, the two-repo
  secret layout, and how to run the `verify/` suite.
- `verify/` is the acceptance suite (85 static contract + 132 mobile + 23 room E2E +
  13 live). Run `cd verify && npm install && npm run contract` after every change; it
  takes seconds and needs no network.
- Price tables share parent grid tracks through subgrid so all row amounts and headers stay aligned, including surcharge rows.
- Keep price-sheet presentation in PriceMenu and menu content in the home menu array; source-photo crops use asset pointers so price edits do not require layout edits.
- Keep booking date presentation in the shared BookingDateStrip (used by BookingDateTimePicker for 预约时间 and BookingDateOnlyPicker for 退房日期, which must stay time-free), with slot generation and availability passed from the home form, so visual changes preserve existing scheduling rules.
- Compute booking availability through the browser-safe booking-slots helper so service tabs, reservation buttons and date changes share the same scheduling rule.
- Keep the complete price categories and booking form on `/booking`; the homepage shows the five category buttons above 热门服务 and its featured cards and promo captions navigate there with the selected category or service, so the homepage stays short.
- Self-host deployments rewrite imported asset pointers to `/assets-v1/<asset_id>/<file>` and fetch the originals into `public/` BEFORE the build (`node scripts/export-assets.mjs fetch public` then `... rewrite src`). Two hard rules: Cloudflare Pages does not serve `_`-prefixed paths (so never point at `/__l5e/assets-v1/...`, which only works inside the Lovable preview), and the Pages worker only serves assets that existed at build time (so pictures must be in `public/` before `bun run build`, never dropped into `dist/` afterwards). `verify/asset-live-check.mjs` checks every picture actually loads after deploy; keep it green.
- Keep compact campaign artwork in ServiceHighlightCarousel's HIGHLIGHTS array and use asset pointers, so future posters inherit the same rotation, controls and enlarged preview without layout edits.
