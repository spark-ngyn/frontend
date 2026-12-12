# Spark Frontend

Admin dashboard Spark, dibangun dengan Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, dan shadcn/ui.

## Menjalankan lokal

Butuh Node.js 22 (lihat `.nvmrc`) dan [Bun](https://bun.sh).

```bash
bun install
cp env.example.txt .env.local
bun run dev
```

Buka http://localhost:3000.

## Perintah

| Perintah | Fungsi |
|---|---|
| `bun run dev` | Dev server |
| `bun run build` | Build produksi |
| `bun run start` | Jalankan hasil build |
| `bun run lint` | oxlint + cek API deprecated |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run format` | Format dengan oxfmt |

## Struktur

- `src/app` — route App Router (`/dashboard/*`, route handler di `src/app/api/*`)
- `src/features/<fitur>` — komponen, query, dan API layer per fitur
- `src/components/ui` — komponen shadcn/ui
- `src/config/nav-config.ts` — menu sidebar dan Cmd+K

Fitur `product` dan `users` masih memakai mock API sebagai contoh pola tabel, form, dan React Query. Ganti `api/data.ts` di fitur tersebut untuk menyambung ke backend.

Konvensi kode ada di [AGENTS.md](./AGENTS.md) dan [CLAUDE.md](./CLAUDE.md). Dokumentasi tambahan ada di `docs/`.

## Lisensi

Diturunkan dari [next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) (MIT). Lihat [LICENSE](./LICENSE).
