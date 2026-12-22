import { Hono, type Context } from "hono";
import { setCookie } from "hono/cookie";
import { nanoid } from "nanoid";
import { z } from "zod";
import { HARGA } from "@/config/harga";
import { findOrder, insertGift } from "@/db/client";
import { giftInput } from "@/gifts/schema";
import { bukaSesi, sinkron } from "./bayar";
import { konfig, orderDari, samaAman, tandaTangan } from "./midtrans";

type App = { Bindings: Env };
const app = new Hono<App>().basePath("/api");

app.onError((err, c) => {
  console.error("[api]", err);
  return c.json({ error: "Lagi ada gangguan di kami. Coba lagi sebentar ya." }, 500);
});

const asal = (c: Context<App>) => new URL(c.req.url).origin;
const dibatasi = async (c: Context<App>) =>
  !(await c.env.LIMITER.limit({ key: c.req.header("cf-connecting-ip") ?? "lokal" })).success;

app.post("/kado", async (c) => {
  if (await dibatasi(c)) return c.json({ error: "Kebanyakan bikin kado. Tunggu semenit ya." }, 429);
  const parsed = giftInput.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return c.json({ error: issue?.message ?? "Isiannya belum pas.", field: issue?.path[0] }, 400);
  }
  // Tanpa kunci Midtrans kado TIDAK jadi gratis: pembuatannya ditutup.
  const k = konfig(c.env);
  if (!k) return c.json({ error: "Pembayarannya lagi disiapin. Balik lagi sebentar ya." }, 503);

  const kado = await insertGift(c.env.DB, {
    ...parsed.data,
    slug: nanoid(12),
    order: `KN-${nanoid(18)}`,
    harga: HARGA,
  });
  const bayar = await bukaSesi(c.env, k, kado, 1, asal(c));
  // Supaya pembeli yang tab-nya tertutup setelah bayar bisa menemukan kadonya lagi dari beranda.
  setCookie(c, "kado", kado.order!, {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    secure: asal(c).startsWith("https:"),
    maxAge: 60 * 60 * 24 * 90,
  });
  return c.json({ bayar }, 201);
});

app.post("/bayar/:order", async (c) => {
  if (await dibatasi(c)) return c.text("Kebanyakan coba. Tunggu semenit ya.", 429);
  const k = konfig(c.env);
  let kado = await findOrder(c.env.DB, c.req.param("order"));
  if (!k || !kado) return c.redirect("/", 303);
  // Cek dulu: jangan sampai yang sudah bayar ditagih dua kali.
  kado = await sinkron(c.env, k, kado);
  if (kado.status === "lunas") return c.redirect(`/bayar/${kado.order}`, 303);
  if (kado.status === "menunggu" && kado.bayarUrl) return c.redirect(kado.bayarUrl, 303);
  return c.redirect(await bukaSesi(c.env, k, kado, kado.percobaan + 1, asal(c)), 303);
});

const notifikasi = z.object({
  order_id: z.string().max(60),
  status_code: z.string().max(10),
  gross_amount: z.string().max(30),
  signature_key: z.string().max(200),
});

app.post("/midtrans", async (c) => {
  const k = konfig(c.env);
  const n = notifikasi.safeParse(await c.req.json().catch(() => null));
  if (!k || !n.success) return c.json({ ok: false }, 400);
  if (!samaAman(await tandaTangan(n.data, k.signatureKey), n.data.signature_key))
    return c.json({ ok: false }, 401);
  const kado = await findOrder(c.env.DB, orderDari(n.data.order_id));
  // Isi webhook hanya pemicu; keputusan selalu dari Status API. Galat → 500 → Midtrans mengirim ulang.
  if (kado) await sinkron(c.env, k, kado, n.data.order_id);
  return c.json({ ok: true });
});

export default app;
