import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { gifts } from "./schema";

const db = (d1: D1Database) => drizzle(d1);

export const insertGift = (d1: D1Database, row: typeof gifts.$inferInsert) =>
  db(d1).insert(gifts).values(row);

export const findGift = (d1: D1Database, slug: string) =>
  db(d1).select().from(gifts).where(eq(gifts.slug, slug)).get();
