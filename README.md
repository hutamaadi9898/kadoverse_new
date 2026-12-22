# Kadoverse (baru)

Lima kado digital yang dimainkan penerimanya. Pembeli mengisi tiga kotak (nama dia, pesan, nama kamu), dapat link
`/g/<slug>`, lalu mengirimnya. Astro 7 di Cloudflare Workers, React 19, Tailwind v4, GSAP, Hono, D1 (Drizzle), Zod 4.

| Perintah                  | Guna                                        |
| ------------------------- | ------------------------------------------- |
| `pnpm dev`                | Server lokal (`pnpm db:migrate:local` dulu) |
| `pnpm check`              | Typecheck + tes                             |
| `pnpm run deploy`         | Build lalu `wrangler deploy`                |
| `pnpm db:migrate:remote`  | Terapkan migrasi D1 ke produksi             |
| `python3 scripts/aset.py` | Master PNG → WebP di `public/kado/`         |

Aturan kerja ada di [`CLAUDE.md`](CLAUDE.md).
