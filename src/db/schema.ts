import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** menunggu = belum dibayar; lunas = link kado aktif; batal = kedaluwarsa, dibatalkan, atau dana dikembalikan. */
export type StatusKado = "menunggu" | "lunas" | "batal";

export const gifts = sqliteTable(
  "gifts",
  {
    slug: text("slug").primaryKey(),
    giftId: text("gift_id").notNull(),
    untuk: text("untuk").notNull(),
    pesan: text("pesan").notNull(),
    dari: text("dari").notNull(),
    createdAt: integer("created_at", { mode: "number" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    status: text("status").$type<StatusKado>().notNull().default("menunggu"),
    /** Kode acak halaman /bayar. Null untuk kado dari sebelum ada pembayaran. */
    order: text("order_code"),
    harga: integer("harga").notNull().default(0),
    /** Naik tiap bayar ulang: order_id Midtrans hanya bisa dipakai sekali. */
    percobaan: integer("percobaan").notNull().default(1),
    bayarUrl: text("bayar_url"),
    bayarSampai: integer("bayar_sampai", { mode: "number" }),
    lunasAt: integer("lunas_at", { mode: "number" }),
  },
  (t) => [uniqueIndex("gifts_order_idx").on(t.order)],
);
export type Kado = typeof gifts.$inferSelect;
