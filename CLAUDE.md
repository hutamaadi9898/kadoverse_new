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
