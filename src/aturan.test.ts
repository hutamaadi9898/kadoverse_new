import { expect, it } from "vitest";
import { GIFT_LIST } from "./gifts/catalog";
import { giftInput, LIMITS } from "./gifts/schema";

const sumber = import.meta.glob("./**/*.{ts,tsx,astro}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

it("tidak ada useEffect (atau saudaranya) di mana pun", () => {
  const pelanggar = Object.entries(sumber)
    .filter(
      ([f, isi]) => !f.endsWith(".test.ts") && /use(Layout|Insertion)?Effect\b|useGSAP/.test(isi),
    )
    .map(([f]) => f);
  expect(Object.keys(sumber).length).toBeGreaterThan(15);
  expect(pelanggar).toEqual([]);
});

it("kado cuma butuh tiga isian", () => {
  expect(Object.keys(giftInput.shape).filter((k) => k !== "giftId")).toEqual([
    "untuk",
    "pesan",
    "dari",
  ]);
});

it.each(GIFT_LIST)("contoh pesan $name muat dan lolos validasi", (g) => {
  for (const p of g.presets) {
    expect(p.text.length).toBeLessThanOrEqual(LIMITS.pesan);
    expect(
      giftInput.safeParse({ giftId: g.id, untuk: "Nadia", dari: "Raka", pesan: p.text }).success,
    ).toBe(true);
  }
});

it("menolak isian kosong dan kado yang tidak dikenal", () => {
  const ok = { giftId: "capit", untuk: "A", dari: "B", pesan: "C" };
  expect(giftInput.safeParse({ ...ok, untuk: "   " }).success).toBe(false);
  expect(giftInput.safeParse({ ...ok, giftId: "x" }).success).toBe(false);
  expect(giftInput.safeParse({ ...ok, pesan: "x".repeat(LIMITS.pesan + 1) }).success).toBe(false);
});
