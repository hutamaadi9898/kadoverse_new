import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const gifts = sqliteTable("gifts", {
  slug: text("slug").primaryKey(),
  giftId: text("gift_id").notNull(),
  untuk: text("untuk").notNull(),
  pesan: text("pesan").notNull(),
  dari: text("dari").notNull(),
  createdAt: integer("created_at", { mode: "number" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});
