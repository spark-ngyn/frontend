# CLAUDE.md

SPARK Engine frontend: Next.js 16 + shadcn/ui, with a Go backend.

## Key References

- **[AGENTS.md](./AGENTS.md)** — Structure, data flow, SPKLU rules, conventions, tests
- **[docs/forms.md](./docs/forms.md)** — Form system: TanStack Form + Zod, composable fields, validation, multi-step, sheet/dialog forms
- **[docs/themes.md](./docs/themes.md)** — Theme system: OKLCH colors, adding themes, font config
- **[docs/deployment.md](./docs/deployment.md)** — Deployment: environment variables, Docker

## Critical Conventions

- **React Query** for all data fetching — `void queryClient.query(...).catch(noop)` on server (`prefetchQuery` is deprecated) + `useSuspenseQuery` on client (standard TanStack pattern), `useMutation` for forms, `HydrationBoundary` + `dehydrate` for hydration, `<Suspense fallback>` for streaming
- **API layer** per feature: `api/data.ts` is server-only and calls the Go backend through `backendFetch`; route handlers in `src/app/api/<name>/` wrap it with `respond`; `api/service.ts` is browser `fetch` to `/api/<name>` via `apiClient`; `queries.ts` exports `<name>Queries` (keys + `queryOptions`) and `<name>Mutations` (`mutationFn` only); components invalidate in `onSettled`
- **No hard-coded data** — figures, dates, areas and stations come from `useSpark().data`
- **nuqs** for URL search params
- **Icons** — only import from `@/components/icons`, never from `@tabler/icons-react` directly
- **Forms** — `useAppForm` from `@/lib/form` (TanStack `createFormHook`) + `form.AppField` rendering the field components in `@/components/forms/fields` (`field.TextField`, `field.SelectField`, …); each component is the shadcn TanStack Form doc anatomy; raw `form.Field` for one-off custom fields; form-level Zod `onSubmit` validators
- **Page headers** — use `PageContainer` props (`pageTitle`, `pageDescription`, `pageHeaderAction`), never import `<Heading>` manually
- **Formatting** — single quotes, JSX single quotes, no trailing comma, 2-space indent
