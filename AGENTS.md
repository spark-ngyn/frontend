# AGENTS.md

Reference for coding agents working on the SPARK Engine frontend. What the app does and how to run it is in [README.md](./README.md).

## Stack

Next.js 16 (App Router), React 19, TypeScript 7 (strict), Tailwind CSS v4, shadcn/ui (base-nova, Base UI primitives), TanStack Query and Form, Zod, nuqs, MapLibre GL, Motion. Bun is the package manager; oxlint and oxfmt check the code; Husky with lint-staged runs before a commit.

## Structure

```
src/
├── app/
│   ├── api/                  # Route handlers: the only API the browser calls
│   ├── dashboard/            # Screens; layout.tsx loads dataset, weights and profile
│   └── login/
├── components/
│   ├── ui/                   # shadcn/ui, kept as upstream
│   ├── forms/fields/         # Form field components
│   ├── layout/               # Sidebar, header, page container, providers
│   ├── kbar/                 # Ctrl+K menu
│   └── icons.tsx             # Icon registry
├── config/nav-config.ts      # Sidebar and Ctrl+K pages
├── features/
│   ├── auth/                 # Login form, server actions, session cookies
│   ├── settings/             # Profile and appearance
│   ├── user/api/             # Signed-in user
│   └── spklu/                # The planning screens
│       ├── api/              # types, data, service, queries
│       ├── lib/              # Shared rules: dataset, scoring, geo, grid, region, format
│       ├── components/       # Shared by several screens
│       ├── store.tsx         # useSpark(): dataset, weights, current UP3
│       └── ringkasan/ peta/ peringkat/ jaringan/ simulasi/
├── lib/                      # backend.ts (server), api-client.ts (browser), form, query client
└── proxy.ts                  # Session guard and token renewal
```

## Commands

```bash
bun run dev
bun run test
bun run typecheck
bun run lint
bun run format
bun run build
```

Run test, typecheck, lint and format:check after every change. `bun run lint` includes two design-system rules from `@shadcn/lint`:

- `shadcn/no-raw-colors`: use theme tokens (`bg-primary`, `text-status-ok-text`), never `bg-sky-500`.
- `shadcn/no-unknown-classes`: flags classes Tailwind can't generate. Define custom utilities with `@utility` in `src/styles/globals.css`.

For an intentional exception, disable the rule next to the code and give the reason.

## Data

Each feature has the same four files, plus route handlers:

| File | Owns | Never contains |
|---|---|---|
| `api/types.ts` | Shapes as the backend sends them | Logic |
| `api/data.ts` | Server-only backend calls through `backendFetch` | React, TanStack Query |
| `app/api/<name>/route.ts` | `respond(() => …)` around a `data.ts` function | Data access |
| `api/service.ts` | Browser calls to `/api/<name>` through `apiClient` | Tokens |
| `api/queries.ts` | `<name>Queries` (keys, `queryOptions`), `<name>Mutations` (`mutationFn` only) | Callbacks, toasts |

- **Server prefetch** reuses the browser's key with the server function: `queryClient.query({ ...spkluQueries.dataset(), queryFn: getDataset })`. `prefetchQuery` is deprecated.
- The dashboard layout and the simulation page **await** their prefetch inside `orLogin(...)`, because nothing can be drawn without it. `orLogin` sends an ended session to the login page. For data that can stream in, use `void queryClient.query(...).catch(noop)` and a `<Suspense>` fallback.
- **Client reads** use `useSuspenseQuery`.
- **Mutations**: the component spreads the shared options and adds its own toasts, and invalidates in `onSettled`. A component callback replaces a shared one, so never put callbacks in `queries.ts`.
- Don't use a Server Action as a `queryFn`.
- The backend validates every body; route handlers pass it on.

## SPKLU rules

- Never hard-code figures, dates, areas or stations. They come from `useSpark().data`; pure functions take `data` as an argument.
- Thresholds live once in `lib/` (`scoring.ts`, `grid.ts`, `utilization.ts`).
- Positions are `MapPoint` world pixels (`lib/geo.ts`). Convert with `lngLatToPx` / `pxToLngLat` at the edges.
- Label estimates as estimates in the interface ("perkiraan").
- Never add daily transaction data to the repository.
- Interface text is Indonesian, plain and short. Code and comments are English.

## Session

`features/auth/actions.ts` logs in and stores both tokens in HttpOnly cookies. `proxy.ts` guards `/dashboard` and `/api` and renews the access token. A 401 in the browser goes to `/login?berakhir=1&next=…`. Browser code never handles tokens.

## Conventions

- Function components, props typed as `{Name}Props`, server components by default.
- Merge classes with `cn()`. Style a link as a button with `cn(buttonVariants({ variant }))`.
- Import icons only from `@/components/icons`; register a new one there first.
- Page headers use `PageContainer` props (`pageTitle`, `pageDescription`, `pageHeaderAction`), never `<Heading>`.
- Forms use `useAppForm` with `form.AppField`. See [docs/forms.md](./docs/forms.md).
- URL state uses nuqs.
- Full-page states (404, 500, 403) are in `components/status-states.tsx`.
- Don't edit `src/components/ui/`; add components with `bunx shadcn add <name>`.
- Single quotes, JSX single quotes, no trailing commas, two spaces.

## Tests

Tests sit next to the code as `*.test.ts`, use `node:test` and `node:assert`, and run with `bun run test`. Add one for new calculation logic.

## Adding a screen

1. If it needs new backend data, add the four `api/` files and a route handler.
2. Create `src/app/dashboard/<name>/page.tsx` and its view under `src/features/`.
3. Add it to `src/config/nav-config.ts`.

Themes: [docs/themes.md](./docs/themes.md). Deployment: [docs/deployment.md](./docs/deployment.md).
