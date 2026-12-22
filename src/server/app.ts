import { Hono } from "hono";
import { nanoid } from "nanoid";
import { insertGift } from "@/db/client";
import { giftInput } from "@/gifts/schema";

const app = new Hono<{ Bindings: Env }>().basePath("/api");

app.onError((err, c) => {
  console.error("[api]", err);
  return c.json({ error: "Lagi ada gangguan di kami. Coba lagi sebentar ya." }, 500);
});

app.post("/kado", async (c) => {
  const ip = c.req.header("cf-connecting-ip") ?? "lokal";
  const { success } = await c.env.LIMITER.limit({ key: ip });
  if (!success) return c.json({ error: "Kebanyakan bikin kado. Tunggu semenit ya." }, 429);

  const parsed = giftInput.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return c.json({ error: issue?.message ?? "Isiannya belum pas.", field: issue?.path[0] }, 400);
  }
  const slug = nanoid(12);
  await insertGift(c.env.DB, { slug, ...parsed.data });
  return c.json({ slug }, 201);
});

export default app;
