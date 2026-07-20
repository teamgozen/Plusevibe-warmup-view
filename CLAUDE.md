# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm** (see `pnpm-lock.yaml`).

- `pnpm dev` — start Vite dev server with HMR
- `pnpm build` — type-check (`tsc -b`) then build; the build fails on any TypeScript error
- `pnpm lint` — run ESLint over the repo
- `pnpm preview` — serve the production build locally

There is no test setup in this repo (no test runner, no test files).

## Architecture

A single-page dashboard (React 19 + Vite + TypeScript) that visualizes cold-email **warmup** account health. Despite the repo name, all data comes from the **PlusVibe API** (`https://api.plusvibe.ai/api/v1`), configured in `src/services/api.ts`.

### Data flow

1. The user enters a **workspace ID** and **API key** via `ConfigDialog`. This `DashboardConfig` is persisted to `localStorage` (`usehooks-ts` `useLocalStorage`, key `warmup-dashboard-config`) — there is no auth backend, the API key is sent directly from the browser as the `x-api-key` header.
2. `useWarmupQuery` and `useTagsQuery` (TanStack Query) fetch `/account/list` and `/tags/list`, keyed by workspace + API key. Queries stay disabled until both config fields are present. `QueryClientProvider` is set up in `src/main.tsx`.
3. `App.tsx` is the orchestrator: it filters accounts by the selected tag, derives domain analytics, and renders stats cards, a tag filter, and two tabbed tables. UI state (active tab, selected tag) is also persisted to `localStorage`.
4. `calculateDomainAnalytics` (`src/utils/analytics.ts`) groups accounts by email domain and averages the per-account health scores into `DomainAnalytics` rows. Note the sentinel convention: reply-rate fields use `-1` to mean "no valid data" (negative source values are excluded from the average, and a domain with no valid values reports `-1`).

### Types

`src/types/warmup.ts` is the single source of truth for API shapes. The `WarmupAccount.payload.analytics` object (health_scores, reply_rates, daily_counters) drives everything in the analytics and table layers — changes to the API response shape start here.

### Table layer

Tables use a **kibo-ui** wrapper (`src/components/kibo-ui/table/index.tsx`) around TanStack Table + shadcn/ui primitives. The pattern is compositional: `TableProvider` (holds the `useReactTable` instance and sorting state via context) wraps render-prop children `TableHeader` / `TableBody` / `TableRow`. Column definitions live in the consuming components (`AccountsTable`, `DomainAnalyticsTable`) and use `TableColumnHeader` for sortable headers. Sorting is client-side; there is no pagination wired up despite some column cells referencing `table.getState().pagination`.

### UI conventions

- **shadcn/ui** (new-york style, `components.json`) with Radix primitives under `src/components/ui/`. Add new primitives with the shadcn CLI; the `@kibo-ui` registry is also configured.
- **Tailwind CSS v4** via the `@tailwindcss/vite` plugin (no `tailwind.config` file — configured through `src/index.css`). Use CSS variables / semantic tokens (`bg-background`, `text-muted-foreground`, `bg-card`, etc.) rather than raw colors.
- Path alias: `@/` → `src/` (defined in both `vite.config.ts` and `tsconfig`).
- Icons come from `lucide-react`.

### Gotchas

- The **React Compiler is currently disabled** in `vite.config.ts` (commented out with a note about debugging a table rendering issue), even though `babel-plugin-react-compiler` is installed. Re-enabling it may resurface that issue.
- `TableBody` in the kibo-ui table has a leftover `console.log(rows)` on every render.
