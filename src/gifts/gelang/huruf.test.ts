import { expect, it } from "vitest";
import { acak, hurufManik } from "./huruf";

it("mengambil kata pertama tanpa aksen", () => {
  expect(hurufManik("Zoé Putri").join("")).toBe("ZOE");
  expect(hurufManik("🎀 nadia").join("")).toBe("NADIA");
});
it("punya cadangan bila nama tanpa huruf Latin", () => {
  expect(hurufManik("❤️").join("")).toBe("KAMU");
});
it("mengacak tanpa kehilangan manik dan tidak pernah berurutan", () => {
  for (const r of [0, 0.5, 0.999]) {
    const a = acak([..."NADIA"], () => r);
    expect([...a].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(a).not.toEqual([0, 1, 2, 3, 4]);
  }
});
