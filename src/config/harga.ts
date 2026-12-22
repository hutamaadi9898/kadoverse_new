/** Harga satu kado (Rupiah). Server selalu memakai angka ini, bukan kiriman browser. */
export const HARGA = 14_900;
export const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
