import { z } from "zod";
import { GIFT_IDS } from "./catalog";

export const LIMITS = { nama: 16, pesan: 220 } as const;

const nama = (label: string) =>
  z
    .string({ error: `${label} belum diisi.` })
    .trim()
    .min(1, `${label} belum diisi.`)
    .max(LIMITS.nama, `${label} maksimal ${LIMITS.nama} huruf.`);

/** Tiga isian, tidak lebih. Berlaku untuk semua kado. */
export const giftInput = z.object({
  giftId: z.enum(GIFT_IDS),
  untuk: nama("Nama dia"),
  pesan: z
    .string({ error: "Pesannya belum diisi." })
    .trim()
    .min(1, "Pesannya belum diisi.")
    .max(LIMITS.pesan, `Pesannya maksimal ${LIMITS.pesan} huruf.`),
  dari: nama("Nama kamu"),
});
