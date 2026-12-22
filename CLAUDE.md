# Kadoverse (baru)

## Aturan

- **Jangan pernah pakai `useEffect`**, `useLayoutEffect`, `useInsertionEffect`, atau `useGSAP`. Dijaga oleh
  `src/aturan.test.ts`. Penggantinya: event handler; ref callback yang mengembalikan fungsi pembersih (bungkus dengan
  `useCallback`) untuk kanvas & animasi masuk; `useSyncExternalStore` untuk status di luar React.
- **Tiga isian saja** untuk semua kado: `untuk`, `pesan`, `dari` (`src/gifts/schema.ts`). Harus selesai dalam semenit.
- Target pembaca: Gen Z & Gen Alpha Indonesia. Copy pakai aku/kamu, santai, pendek, tidak cringe.
- Palet ada di `src/styles/base.css` dan sama dengan kadoverse.com lama.
- Tiap kado harus bisa selesai tanpa sensor, dengan papan ketik, dan saat `prefers-reduced-motion`. Pesan 220 huruf
  harus tetap terbaca di layar 320×568.

## Menambah kado

1. `src/gifts/catalog.ts`: data kado + contoh pesan.
2. `src/gifts/<id>/`: scene React (`SceneProps`), panggil `onSelesai` saat pesan sudah tampil. Daftarkan di `Player.tsx`.
3. Aset: `design/aset/<grup>/` (prompt.txt + master PNG dari Codex `gpt-6-luna`, effort low, satu gambar per proses),
   lalu `python3 scripts/aset.py`. Suara disintesis di `src/lib/suara.ts`, tanpa berkas audio.

## Pembayaran (Midtrans Snap, halaman bayar Midtrans)

- Alur: `/bikin` → `POST /api/kado` → Snap → `/bayar/<order>` → link `/g/<slug>`. Link hanya aktif bila `status = lunas`.
- `src/server/midtrans.ts` (API), `src/server/bayar.ts` (sesi & sinkron status). Keputusan lunas **selalu** dari Status
  API, bukan webhook atau browser. Webhook (`/api/midtrans`) dikirim lewat header per transaksi, jadi setelan
  notifikasi dashboard milik kadoverse.com lama tidak disentuh.
- Harga: `src/config/harga.ts`. Mode: `MIDTRANS_ENV` di `wrangler.jsonc`. Secret: `MIDTRANS_SERVER_KEY`.
- Tes lokal: jalankan `node scripts/midtrans-tiruan.mjs`, isi `.dev.vars` dari `.dev.vars.example`, lalu `pnpm dev`.

## Klip Story

- `src/rekam/klip.ts` menggambar ulang tiap kado di kanvas 720×1280 (fungsi murni dari waktu), `rekam.ts` merekamnya
  dengan MediaRecorder + suara, `Rekam.tsx` pratinjau dan `navigator.share`. Semua di perangkat, tidak ada unggahan.
- Kado baru wajib punya klip di `KLIP`. Browser tanpa MP4 H.264 mendapat gambar PNG, bukan video.
