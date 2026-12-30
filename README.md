# SPARK Engine Frontend

Aplikasi web untuk memilih lokasi SPKLU PLN di Pulau Jawa. Dibangun dengan Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, dan shadcn/ui. Data berasal dari [backend SPARK](../backend/README.md).

## Layar

| Alamat | Isi |
|---|---|
| `/login` | Masuk dengan email atau NIP |
| `/dashboard/ringkasan` | Kondisi SPKLU se-Jawa, kab/kota prioritas, energi per bulan |
| `/dashboard/peta` | Peta permintaan, SPKLU yang ada, kandidat, dan penyulang |
| `/dashboard/peringkat` | Kandidat satu UP3 urut skor, bobot bisa diatur |
| `/dashboard/peringkat/[id]` | Asal skor, saran mesin, balik modal, kesiapan jaringan |
| `/dashboard/jaringan` | Beban penyulang dan dampak SPKLU baru |
| `/dashboard/simulasi` | Coba lokasi dan jumlah mesin, lalu simpan skenarionya |
| `/dashboard/settings` | Profil dan tampilan |

## Menjalankan di komputer sendiri

Butuh Node.js 22 (lihat `.nvmrc`) dan [Bun](https://bun.sh).

1. Jalankan backend lebih dulu, termasuk migrasi dan seed. Caranya ada di [README backend](../backend/README.md).
2. Di folder ini:

   ```bash
   bun install
   cp env.example.txt .env.local
   bun run dev
   ```

3. Buka http://localhost:3000 dan masuk dengan akun admin dari `.env` backend.

| Variabel | Isi |
|---|---|
| `BACKEND_URL` | Alamat backend, bawaan `http://localhost:8888`. Hanya dibaca di server |
| `NEXT_PUBLIC_APP_URL` | Alamat publik aplikasi, untuk metadata |
| `BUILD_STANDALONE` | `true` untuk build Docker |

## Perintah

| Perintah | Fungsi |
|---|---|
| `bun run dev` | Server pengembangan |
| `bun run build` lalu `bun run start` | Build dan jalankan versi produksi |
| `bun run test` | Tes unit |
| `bun run typecheck` | Cek tipe |
| `bun run lint` | oxlint dan cek API usang |
| `bun run format` | Rapikan dengan oxfmt |

## Cara data mengalir

```
Browser → /api/* (route handler Next.js) → backend Go → PostgreSQL
Halaman server ────────────────────────────┘
```

Token disimpan di cookie HttpOnly, jadi JavaScript di browser tidak pernah melihatnya. `src/proxy.ts` menjaga `/dashboard` dan `/api`, dan memperbarui access token yang habis.

`src/app/dashboard/layout.tsx` mengambil data perencanaan sekali. `buildSparkData` (`src/features/spklu/lib/dataset.ts`) mengubahnya ke bentuk siap pakai, lalu semua layar membacanya lewat `useSpark()`.

## Dari mana angkanya

- **Skor lokasi**: indikator 1–5 dikali bobot, dirata-rata dari daya tarik pasar dan kesiapan investasi. Batas 70 menentukan rekomendasi. Ada di `lib/scoring.ts`.
- **Batas beban**: aman di bawah 60%, waspada 60–80%, penuh di atas 80%. Ada di `lib/grid.ts`.
- **Keterpakaian**: sering antre mulai 18%, jarang dipakai di bawah 5%. Ada di `lib/utilization.ts`.
- **Balik modal di Detail Lokasi**: `peringkat/detail/model.ts`, memakai harga rata-rata per kWh terbaru.
- **Simulasi**: `simulasi/model.ts`.

Hasil simulasi, beban penyulang, dan pemakaian per lokasi adalah perkiraan. Rinciannya ada di [data.md backend](../backend/docs/data.md).

Konvensi kode ada di [AGENTS.md](./AGENTS.md). Panduan lain ada di `docs/`.

## Lisensi

Diturunkan dari [next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) (MIT). Lihat [LICENSE](./LICENSE).
