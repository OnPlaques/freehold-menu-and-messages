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

## Website architecture
- Use TanStack Start file routes with shared presentation components; this is the supported platform stack rather than Next.js.
- Keep business facts and page content in typed root content files so missing facts remain explicit. The live menu, till number and delivery rates are in the database, because staff edit them; the menu in content is only the starting menu that tests compare with.
- Store takeaway and delivery orders in Lovable Cloud; event and catering requests stay WhatsApp-only and unstored. Reservations use transactional table locking and a database exclusion constraint to prevent double booking.
- Compute prices, fees and totals in database functions, and change an order only through functions that check the caller's role, so no page can set a price, fee or payment status. An order needs an admin-confirmed payment before it can be completed.
- Customers open their order only by its secret link key; signed-in accounts can never read that key. Staff (admin) and riders have separate roles in user_roles, and row rules limit riders to orders assigned to them.
- Keep each page body in its own module under src/components/pages and only shared parts in src/components/cafe.tsx, so a visit downloads only the page it opens.
- Serve fonts as project assets with preloads, not from a third-party font host, to avoid slow first paint and font flashes.
