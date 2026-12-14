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

## Project rules

- Render village placement through VillageLandscape using the existing persisted grid coordinates; the continuous illustrated terrain is presentation only. Why: existing purchases and village layouts stay intact while removing visible tile boxes.
- Full social profiles are owner-readable only; limited authenticated search and participant-scoped friend-name RPCs expose only user IDs and nicknames. Friendships are participant-readable and changed only via checked RPCs; leaderboards derive XP inside restricted SQL functions mirroring levels.ts and return aggregates only. Why: private profile settings, habits and client-editable scores are not shared.

- Habit data (habits, habit_entries) is read and written from the browser with the generated Supabase client under RLS, cached via React Query keys `["habits"]` and `["entries"]`; signed-in pages live under `src/routes/_authenticated/` (client-only). Why: personal data only, no server-side secrets needed.
- Streak, goal-met and long-term pacing rules live as pure functions in `src/lib/habits.ts` with tests in `src/lib/habits.test.ts`. Why: keeps the rules testable and shared by all screens.
- Habit accent colors are chosen with `data-habit="<name>"`, which sets `--habit` (utilities `bg-habit`, `text-habit`, `stroke-habit`). Why: per-item colors without hardcoded color classes.
- XP, levels, titles and badges are derived from habit data by pure functions in `src/lib/levels.ts` (tests in `src/lib/levels.test.ts`); earned rewards are written once to `reward_unlocks` by `RewardSync` in the signed-in layout, which also shows the celebration. Why: one source of truth for the rules, and rewards stay unlocked once handed out.
- The AI coach streams from the server route `src/routes/api/coach.ts` (logic in `src/lib/coach.server.ts`, verifies the bearer token, uses the user's RLS client for context and history); one conversation per user is stored in `coach_messages`. Static per-habit tips and exercises live in `src/lib/coach-tips.ts`. Why: keeps the AI key server-side while tips work without AI.
- Village currency (Taler) is never stored as a balance: `public.coin_balance()` derives it from `reward_unlocks` (via `coin_value`, mirrored by `coinsForReward` in `src/lib/village.ts`) plus the `coin_transactions` ledger. Buying, decorating, unlocking designs and demolishing only happen through SECURITY DEFINER functions (`village_*`); clients may only update position/design columns, and a trigger rejects locked premium designs. Prices live in `village_catalog`; names and SVG art live in `src/lib/village.ts` and `src/components/village/VillageArt.tsx`. Why: the balance can't be faked from the browser and prices have one source of truth.
