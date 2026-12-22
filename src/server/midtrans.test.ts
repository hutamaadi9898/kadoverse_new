import { describe, expect, it } from "vitest";
import { hasil, idMidtrans, konfig, orderDari, samaAman, tandaTangan } from "./midtrans";

const env = (isi: object) => ({ MIDTRANS_ENV: "sandbox", ...isi }) as unknown as Env;

it("sandbox adalah bawaan, dan tanpa kunci pembayaran mati", () => {
  expect(konfig(env({}))).toBeNull();
  expect(konfig(env({ MIDTRANS_SERVER_KEY: "K" }), false)?.api).toBe(
    "https://api.sandbox.midtrans.com",
  );
  expect(konfig(env({ MIDTRANS_SERVER_KEY: "K", MIDTRANS_ENV: "production" }), false)?.api).toBe(
    "https://api.midtrans.com",
  );
  expect(
    konfig(env({ MIDTRANS_SERVER_KEY: "K", MIDTRANS_TIRUAN: "http://x" }), false)?.api,
  ).not.toBe("http://x");
});

describe("hasil", () => {
  it.each([
    ["settlement", undefined, "14900.00", "lunas"],
    ["capture", "accept", "14900.00", "lunas"],
    ["capture", "challenge", "14900.00", null],
    ["settlement", undefined, "1.00", null],
    ["pending", undefined, "14900.00", null],
    ["deny", undefined, "14900.00", null],
    ["expire", undefined, "14900.00", "batal"],
    ["refund", undefined, "14900.00", "batal"],
  ])("%s/%s/%s → %s", (transaction_status, fraud_status, gross_amount, ke) => {
    expect(hasil({ transaction_status, fraud_status, gross_amount }, 14900)).toBe(ke);
  });
});

it("nomor percobaan bisa dipetakan balik ke order", () => {
  expect(idMidtrans("KN-a-b_c", 1)).toBe("KN-a-b_c");
  expect(orderDari(idMidtrans("KN-a-b_c", 3))).toBe("KN-a-b_c");
});

it("tanda tangan SHA-512 dan pembandingnya", async () => {
  const t = await tandaTangan({ order_id: "A", status_code: "200", gross_amount: "10.00" }, "K");
  expect(t).toHaveLength(128);
  expect(samaAman(t, t)).toBe(true);
  expect(samaAman(t, t.slice(1))).toBe(false);
  expect(samaAman(t, "")).toBe(false);
});
