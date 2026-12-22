/** Nama → huruf manik: kata pertama, tanpa aksen/emoji, maksimal 10 manik. */
export function hurufManik(nama: string): string[] {
  const bersih = nama
    .normalize("NFD")
    .toUpperCase()
    .split(/\s+/)
    .map((k) => k.replace(/[^A-Z0-9]/g, ""))
    .find(Boolean);
  return [...(bersih ?? "KAMU")].slice(0, 10);
}

/** Acak urutan, tetapi jangan sampai sama persis dengan urutan aslinya. */
export function acak(huruf: string[], rnd = Math.random): number[] {
  const idx = huruf.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  if (idx.length > 1 && idx.every((v, i) => v === i)) idx.push(idx.shift()!);
  return idx;
}
