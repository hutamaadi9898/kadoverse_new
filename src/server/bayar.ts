import { findOrder, updateOrder } from "@/db/client";
import type { Kado } from "@/db/schema";
import { GIFTS, isGiftId } from "@/gifts/catalog";
import {
  ambilStatus,
  buatTransaksi,
  hasil,
  idMidtrans,
  MENIT_BAYAR,
  type Konfig,
} from "./midtrans";

/** Buka sesi bayar Midtrans dan simpan alamatnya. */
export async function bukaSesi(env: Env, k: Konfig, kado: Kado, percobaan: number, origin: string) {
  const order = kado.order!;
  const bayarUrl = await buatTransaksi(k, {
    id: idMidtrans(order, percobaan),
    order,
    harga: kado.harga,
    nama: isGiftId(kado.giftId) ? GIFTS[kado.giftId].name : "digital",
    origin,
  });
  await updateOrder(env.DB, order, ["menunggu", "batal"], {
    status: "menunggu",
    percobaan,
    bayarUrl,
    bayarSampai: Date.now() + MENIT_BAYAR * 60_000,
  });
  return bayarUrl;
}

/** Samakan status kado dengan Midtrans. `id` diisi webhook karena bisa merujuk percobaan sebelumnya. */
export async function sinkron(env: Env, k: Konfig, kado: Kado, id?: string): Promise<Kado> {
  const order = kado.order!;
  const kini = idMidtrans(order, kado.percobaan);
  const s = await ambilStatus(k, id ?? kini);
  const ke = s && hasil(s, kado.harga);

  if (ke === "lunas") {
    // Dari "batal" juga boleh: uang yang telat masuk tetap menerbitkan kadonya.
    await updateOrder(env.DB, order, ["menunggu", "batal"], {
      status: "lunas",
      lunasAt: Date.now(),
    });
  } else if (ke === "batal") {
    const danaKembali = /refund|chargeback/.test(s!.transaction_status);
    // Percobaan lama yang kedaluwarsa tidak boleh membatalkan percobaan yang sedang jalan.
    if (danaKembali || !id || id === kini)
      await updateOrder(env.DB, order, danaKembali ? ["lunas"] : ["menunggu"], { status: "batal" });
  } else if (!s && !id && kado.bayarSampai && kado.bayarSampai < Date.now()) {
    await updateOrder(env.DB, order, ["menunggu"], { status: "batal" });
  } else return kado;
  return (await findOrder(env.DB, order)) ?? kado;
}
