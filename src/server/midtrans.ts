import type { StatusKado } from "@/db/schema";

export const MENIT_BAYAR = 60;

export interface Konfig {
  serverKey: string;
  signatureKey: string;
  api: string;
  snap: string;
}

/** Sandbox adalah bawaan: hanya `MIDTRANS_ENV=production` yang menagih uang sungguhan. */
export function konfig(env: Env, dev = import.meta.env.DEV): Konfig | null {
  if (!env.MIDTRANS_SERVER_KEY) return null;
  const sub = (env.MIDTRANS_ENV as string) === "production" ? "" : "sandbox.";
  const tiruan = dev ? env.MIDTRANS_TIRUAN : undefined;
  return {
    serverKey: env.MIDTRANS_SERVER_KEY,
    signatureKey: env.SIGNATURE_SECRET_KEY || env.MIDTRANS_SERVER_KEY,
    api: tiruan ?? `https://api.${sub}midtrans.com`,
    snap: tiruan ?? `https://app.${sub}midtrans.com`,
  };
}

/** "~" tidak pernah muncul di kode order, jadi aman sebagai pemisah nomor percobaan. */
export const idMidtrans = (order: string, percobaan: number) =>
  percobaan > 1 ? `${order}~${percobaan}` : order;
export const orderDari = (id: string) => id.split("~")[0]!;

const kepala = (k: Konfig) => ({
  accept: "application/json",
  "content-type": "application/json",
  authorization: `Basic ${btoa(`${k.serverKey}:`)}`,
});

export async function buatTransaksi(
  k: Konfig,
  t: { id: string; order: string; harga: number; nama: string; origin: string },
) {
  const res = await fetch(`${k.snap}/snap/v1/transactions`, {
    method: "POST",
    // Webhook ditentukan per transaksi: setelan notifikasi di dashboard (situs lama) tidak perlu diubah.
    headers: { ...kepala(k), "x-override-notification": `${t.origin}/api/midtrans` },
    body: JSON.stringify({
      transaction_details: { order_id: t.id, gross_amount: t.harga },
      item_details: [
        { id: "kado", name: `Kado ${t.nama}`.slice(0, 50), price: t.harga, quantity: 1 },
      ],
      expiry: { unit: "minute", duration: MENIT_BAYAR },
      callbacks: { finish: `${t.origin}/bayar/${t.order}` },
    }),
  });
  if (!res.ok) throw new Error(`Snap HTTP ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { redirect_url: string }).redirect_url;
}

export interface StatusMidtrans {
  transaction_status: string;
  fraud_status?: string;
  gross_amount: string;
}

/** Null = pembeli belum memilih metode bayar. */
export async function ambilStatus(k: Konfig, id: string): Promise<StatusMidtrans | null> {
  const res = await fetch(`${k.api}/v2/${encodeURIComponent(id)}/status`, { headers: kepala(k) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Status Midtrans HTTP ${res.status}`);
  const isi = (await res.json()) as StatusMidtrans & { status_code: string };
  // Midtrans juga bisa membalas HTTP 200 dengan status_code 404 di badannya.
  if (isi.status_code === "404") return null;
  if (!isi.transaction_status) throw new Error(`Status Midtrans tak dikenal: ${isi.status_code}`);
  return isi;
}

/** Status Midtrans → status kado. Null = jangan ubah apa pun. */
export function hasil(s: StatusMidtrans, harga: number): StatusKado | null {
  switch (s.transaction_status) {
    case "settlement":
    case "capture":
      if (s.fraud_status && s.fraud_status !== "accept") return null;
      return Number(s.gross_amount) === harga ? "lunas" : null;
    case "expire":
    case "cancel":
    case "refund":
    case "chargeback":
      return "batal";
    default:
      // pending, dan deny/failure: pembeli masih bisa ganti metode di halaman Snap yang sama.
      return null;
  }
}

export async function tandaTangan(
  n: { order_id: string; status_code: string; gross_amount: string },
  kunci: string,
) {
  const data = new TextEncoder().encode(n.order_id + n.status_code + n.gross_amount + kunci);
  const d = new Uint8Array(await crypto.subtle.digest("SHA-512", data));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function samaAman(a: string, b: string) {
  let beda = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}
