// Secret Worker, tidak tercantum di wrangler.jsonc.
interface Env {
  /** Dashboard Cloudflare > kadoverse-new > Settings > Variables and Secrets. */
  MIDTRANS_SERVER_KEY?: string;
  /** Hanya bila akun Midtrans punya rahasia tanda tangan terpisah; kosong = memakai server key. */
  SIGNATURE_SECRET_KEY?: string;
  /** Server tiruan untuk tes lokal; diabaikan di luar `astro dev`. */
  MIDTRANS_TIRUAN?: string;
}
