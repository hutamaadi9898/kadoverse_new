import { and, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { gifts, type Kado, type StatusKado } from "./schema";

const db = (d1: D1Database) => drizzle(d1);

export const insertGift = (d1: D1Database, row: typeof gifts.$inferInsert) =>
  db(d1).insert(gifts).values(row).returning().get();

/** Hanya kado lunas yang bisa dibuka. */
export const findPaidGift = (d1: D1Database, slug: string) =>
  db(d1)
    .select()
    .from(gifts)
    .where(and(eq(gifts.slug, slug), eq(gifts.status, "lunas")))
    .get();

export const findOrder = (d1: D1Database, order: string) =>
  db(d1).select().from(gifts).where(eq(gifts.order, order)).get();

export const updateOrder = (
  d1: D1Database,
  order: string,
  dari: StatusKado[],
  isi: Partial<Kado>,
) =>
  db(d1)
    .update(gifts)
    .set(isi)
    .where(and(eq(gifts.order, order), inArray(gifts.status, dari)));
