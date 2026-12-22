import { sfx } from "@/lib/suara";
import { hurufManik } from "@/gifts/gelang/huruf";
import type { GiftData } from "@/gifts/types";

/** Klip Story 9:16. Tiap bingkai hanya bergantung pada `t`, jadi bisa digambar ulang kapan saja. */
export const W = 720;
export const H = 1280;
export const DURASI = 9;
/** Mulai layar pesan. */
const AKHIR = 4.6;

export interface IsiKlip extends GiftData {
  hasil: string[];
  tampilkanPesan: boolean;
}
type G = CanvasRenderingContext2D;
type Gambar = Record<string, HTMLImageElement>;
interface Klip {
  aset: (d: IsiKlip) => string[];
  suara: [number, () => void][];
  gambar: (g: G, t: number, d: IsiKlip, a: Gambar) => void;
}

const INK = "#1e2a78";
const JUDUL = '"Bricolage Grotesque Variable", sans-serif';
const TANGAN = '"Caveat Variable", cursive';
const TAU = Math.PI * 2;

const jepit = (x: number) => Math.min(1, Math.max(0, x));
const maju = (t: number, dari: number, lama: number) => jepit((t - dari) / lama);
const halus = (x: number) => x * x * (3 - 2 * x);
const lontar = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const pantul = (x: number) => {
  if (x < 0.36) return 7.6 * x * x;
  if (x < 0.73) return 7.6 * (x - 0.545) ** 2 + 0.75;
  if (x < 0.91) return 7.6 * (x - 0.818) ** 2 + 0.94;
  return 7.6 * (x - 0.955) ** 2 + 0.985;
};

/** Gambar berpusat di (x, y), muat di kotak s×s. */
function pasang(g: G, im: HTMLImageElement | undefined, x: number, y: number, s: number, rot = 0) {
  if (!im || s <= 0) return;
  const k = s / Math.max(im.naturalWidth, im.naturalHeight);
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(
    im,
    (-im.naturalWidth * k) / 2,
    (-im.naturalHeight * k) / 2,
    im.naturalWidth * k,
    im.naturalHeight * k,
  );
  g.restore();
}
function penuh(g: G, im: HTMLImageElement) {
  const k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  g.drawImage(
    im,
    (W - im.naturalWidth * k) / 2,
    H - im.naturalHeight * k,
    im.naturalWidth * k,
    im.naturalHeight * k,
  );
}

function bungkus(g: G, teks: string, lebar: number) {
  const baris: string[] = [];
  for (const paragraf of teks.split("\n")) {
    let kini = "";
    for (const kata of paragraf.split(/\s+/)) {
      let sisa = kata;
      if (g.measureText(kini ? `${kini} ${sisa}` : sisa).width <= lebar) {
        kini = kini ? `${kini} ${sisa}` : sisa;
        continue;
      }
      if (kini) baris.push(kini);
      // Kata tanpa spasi yang lebih lebar dari kotaknya dipotong paksa.
      while (g.measureText(sisa).width > lebar) {
        let n = sisa.length - 1;
        while (n > 1 && g.measureText(sisa.slice(0, n)).width > lebar) n--;
        baris.push(sisa.slice(0, n));
        sisa = sisa.slice(n);
      }
      kini = sisa;
    }
    baris.push(kini);
  }
  return baris;
}

/** Teks terbesar yang muat di kotak. Mengembalikan y setelah baris terakhir. */
function kotakTeks(
  g: G,
  teks: string,
  o: {
    x: number;
    y: number;
    w: number;
    h: number;
    maks: number;
    font: (px: number) => string;
    rapat?: number;
  },
) {
  let px = o.maks;
  let baris: string[] = [];
  const rapat = o.rapat ?? 1.2;
  for (; px > 14; px -= 2) {
    g.font = o.font(px);
    baris = bungkus(g, teks, o.w);
    if (baris.length * px * rapat <= o.h) break;
  }
  baris.forEach((b, i) => g.fillText(b, o.x, o.y + px * 0.85 + i * px * rapat));
  return o.y + baris.length * px * rapat;
}

/** "Buat …," + pesan + "dari …" di dalam satu kotak. */
function surat(
  g: G,
  d: IsiKlip,
  o: {
    x: number;
    y: number;
    w: number;
    h: number;
    warna: string;
    aksen: string;
    tangan?: boolean;
    maks?: number;
    tengah?: boolean;
  },
) {
  const f = (berat: number) => (px: number) => `${berat} ${px}px ${o.tangan ? TANGAN : JUDUL}`;
  const kecil = o.tangan ? 46 : 32;
  g.textAlign = o.tengah ? "center" : "left";
  g.fillStyle = o.aksen;
  let y = kotakTeks(g, `Buat ${d.untuk},`, { ...o, h: kecil * 1.3, maks: kecil, font: f(700) });
  g.fillStyle = o.warna;
  const isi = d.tampilkanPesan ? d.pesan : "Isi pesannya cuma buat aku.";
  y = kotakTeks(g, isi, {
    ...o,
    y: y + 10,
    h: o.h - kecil * 2.6 - 24,
    maks: o.maks ?? 58,
    font: f(o.tangan ? 600 : 500),
    rapat: o.tangan ? 1.05 : 1.25,
  });
  g.fillStyle = o.aksen;
  kotakTeks(g, `dari ${d.dari}`, { ...o, y: y + 12, h: kecil * 1.3, maks: kecil, font: f(700) });
}

/** Pembuka: "Buat Nadia" besar, naik keluar layar saat adegan mulai. */
function pembuka(g: G, t: number, d: IsiKlip, warna: string) {
  const keluar = halus(maju(t, 1.1, 0.4));
  if (keluar >= 1) return;
  g.save();
  g.translate(0, -keluar * 760);
  g.fillStyle = warna;
  g.textAlign = "left";
  const muncul = lontar(maju(t, 0, 0.45));
  g.globalAlpha = jepit(t * 6);
  let px = 230;
  do g.font = `condensed 800 ${(px -= 6)}px ${JUDUL}`;
  while (g.measureText(d.untuk).width > W - 100 && px > 60);
  g.fillText("Buat", 50, 330 + (1 - muncul) * 120);
  g.fillText(d.untuk, 50, 330 + px * 0.88 + (1 - muncul) * 200);
  g.restore();
}
function merek(g: G, warna: string) {
  g.font = `condensed 800 40px ${JUDUL}`;
  g.textAlign = "center";
  g.fillStyle = warna;
  g.fillText("Kadoverse.", W / 2, H - 70);
}

const BONEKA = ["oren", "hiu", "kapibara", "tahu", "komodo"];
const capit: Klip = {
  aset: () => BONEKA,
  suara: [
    [0, sfx.koin],
    [1.5, () => sfx.motor(1)],
    [2.5, sfx.capit],
    [2.8, () => sfx.motor(1.2)],
    [AKHIR + 0.3, sfx.buk],
    [AKHIR + 0.8, sfx.hore],
  ],
  gambar(g, t, d, a) {
    const menang = d.hasil[0] ?? "kapibara";
    g.fillStyle = "#d81e2c";
    g.fillRect(0, 0, W, H);
    if (t < AKHIR) {
      const naik = 1 - lontar(maju(t, 1.1, 0.5));
      g.save();
      g.translate(0, naik * H);
      g.fillStyle = INK;
      g.beginPath();
      g.roundRect(40, 190, W - 80, 940, 46);
      g.fill();
      g.beginPath();
      g.roundRect(64, 214, W - 128, 892, 30);
      g.clip();
      g.fillStyle = "#b9d2f0";
      g.fillRect(0, 0, W, H);
      const lain = BONEKA.filter((b) => b !== menang);
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 4; i++) {
          g.globalAlpha = 1;
          pasang(g, a[lain[(i + r * 2) % 4]!], 110 + i * 170 + r * 40 - 20, 850 + r * 120, 240);
        }
      const turun = halus(maju(t, 1.6, 0.9));
      const angkat = halus(maju(t, 2.9, 1.5));
      const yb = 1010 - angkat * 640;
      const yc = 260 + turun * 610 - angkat * 640 + (angkat > 0 ? 30 * angkat : 0);
      const goyang = Math.sin(t * 7) * 0.05 * (angkat > 0 && angkat < 1 ? 1 : 0);
      pasang(g, a[menang], W / 2, Math.max(yb, 420), 290, goyang);
      const rapat = maju(t, 2.5, 0.2) * 0.32;
      g.fillStyle = "#5d668f";
      g.fillRect(W / 2 - 7, 0, 14, Math.max(yc, 262));
      g.strokeStyle = "#46508a";
      g.lineWidth = 20;
      g.lineCap = g.lineJoin = "round";
      for (const s of [-1, 1]) {
        g.save();
        g.translate(W / 2 + s * 14, Math.max(yc, 262) + 20);
        g.rotate(s * rapat);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(s * 78, 56);
        g.lineTo(s * 66, 142);
        g.lineTo(s * 34, 158);
        g.stroke();
        g.restore();
      }
      g.fillStyle = "#d81e2c";
      g.beginPath();
      g.roundRect(W / 2 - 46, Math.max(yc, 262) - 20, 92, 58, 18);
      g.fill();
      g.restore();
    } else {
      const jatuh = pantul(maju(t, AKHIR, 0.8));
      const label = lontar(maju(t, AKHIR + 0.55, 0.5));
      if (label > 0.01 && t > AKHIR + 0.55) {
        g.save();
        g.translate(W / 2, 560);
        g.rotate((1 - label) * -0.4 - 0.02);
        g.fillStyle = "#ddbd98";
        g.beginPath();
        g.moveTo(-220, 0);
        for (const [x, y] of [
          [220, 0],
          [310, 70],
          [310, 520],
          [-310, 520],
          [-310, 70],
        ] as const)
          g.lineTo(x, y);
        g.fill();
        g.fillStyle = "#d81e2c";
        g.beginPath();
        g.arc(0, 44, 13, 0, TAU);
        g.fill();
        surat(g, d, { x: -262, y: 80, w: 524, h: 420, warna: "#33210f", aksen: "#33210f" });
        g.restore();
      }
      pasang(g, a[menang], W / 2, 395 - (1 - jatuh) * 800, 400);
      merek(g, "#fff8f0");
    }
    pembuka(g, t, d, "#fff8f0");
  },
};

const TITIK: [number, number][] = [
  [-95, -80],
  [85, 70],
  [80, -95],
  [-90, 80],
  [0, -5],
  [0, 145],
];
const topping = (d: IsiKlip) => (d.hasil.length ? d.hasil : ["telur", "bakso", "ceker", "sawi"]);
const seblak: Klip = {
  aset: (d) => ["wajan", "mangkuk", ...topping(d)],
  suara: [
    [0, sfx.koin],
    [1.7, sfx.plung],
    [2, sfx.plung],
    [2.3, sfx.plung],
    ...[2.8, 3.1, 3.4, 3.7, 4].map((x) => [x, sfx.aduk] as [number, () => void]),
    [AKHIR + 0.4, sfx.hore],
  ],
  gambar(g, t, d, a) {
    g.fillStyle = "#f5cd47";
    g.fillRect(0, 0, W, H);
    if (t < AKHIR) {
      const s = lontar(maju(t, 1.1, 0.5));
      const y = 660 + (1 - s) * 900;
      pasang(g, a.wajan, W / 2, y, 660);
      g.save();
      g.translate(W / 2, y);
      g.rotate(halus(maju(t, 2.8, 1.7)) * TAU * 1.3);
      topping(d).forEach((n, i) => {
        const m = maju(t, 1.45 + i * 0.18, 0.4);
        if (m <= 0) return;
        const [x, ty] = TITIK[i % 6]!;
        pasang(g, a[n], x, ty - (1 - m) ** 2 * 800, 215 * (1 + (1 - m) * 0.4), (1 - m) * -2);
      });
      g.restore();
    } else {
      const naik = lontar(maju(t, AKHIR, 0.6));
      const kertas = halus(maju(t, AKHIR + 0.35, 0.5));
      g.save();
      g.translate(0, (1 - kertas) * 900);
      g.rotate(0.012);
      g.fillStyle = "#fcfbf8";
      g.beginPath();
      g.moveTo(55, 520);
      g.lineTo(665, 520);
      for (let i = 0; i <= 14; i++) g.lineTo(665 - (i * 610) / 14, 1105 + (i % 2 ? 16 : 0));
      g.fill();
      surat(g, d, { x: 100, y: 650, w: 520, h: 420, warna: INK, aksen: INK });
      g.restore();
      for (let i = 0; i < 3; i++) {
        const f = (t * 0.45 + i / 3) % 1;
        g.fillStyle = `rgb(255 255 255 / ${0.35 * Math.sin(f * Math.PI)})`;
        g.beginPath();
        g.ellipse(
          270 + i * 90 + Math.sin(f * 5 + i) * 14,
          290 - f * 120,
          16 + f * 20,
          46,
          0,
          0,
          TAU,
        );
        g.fill();
      }
      pasang(g, a.mangkuk, W / 2, 430 + (1 - naik) * 900, 430, (1 - naik) * -0.2);
      merek(g, INK);
    }
    pembuka(g, t, d, INK);
  },
};

let embun: { kunci: string; lapis: HTMLCanvasElement; kerja: HTMLCanvasElement } | undefined;
function siapkanEmbun(d: IsiKlip, latar: HTMLImageElement) {
  if (embun?.kunci === d.untuk) return embun;
  const lapis = document.createElement("canvas");
  const kerja = document.createElement("canvas");
  lapis.width = kerja.width = W;
  lapis.height = kerja.height = H;
  const g = lapis.getContext("2d")!;
  const kecil = document.createElement("canvas");
  kecil.width = 14;
  kecil.height = 24;
  kecil.getContext("2d")!.drawImage(latar, 0, 0, 14, 24);
  g.drawImage(kecil, 0, 0, W, H);
  g.fillStyle = "rgb(198 212 230 / 0.66)";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = i % 2 ? "rgb(255 255 255 / 0.4)" : "rgb(60 85 125 / 0.22)";
    g.beginPath();
    g.arc(Math.random() * W, Math.random() * H, Math.random() ** 5 * 5 + 0.7, 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = "destination-out";
  let px = 290;
  do g.font = `700 ${(px -= 6)}px ${TANGAN}`;
  while (g.measureText(d.untuk).width > W * 0.82 && px > 60);
  g.textAlign = "center";
  g.lineWidth = 7;
  g.lineJoin = "round";
  g.translate(W / 2, 560);
  g.rotate(-0.06);
  g.fillText(d.untuk, 0, 0);
  g.strokeText(d.untuk, 0, 0);
  return (embun = { kunci: d.untuk, lapis, kerja });
}
const kaca: Klip = {
  aset: () => ["jendela", "payung"],
  suara: [
    ...[1.6, 1.9, 2.2, 2.5, 2.8, 3.1, 3.4, 3.7, 4].map(
      (x) => [x, sfx.usap] as [number, () => void],
    ),
    [AKHIR, sfx.hore],
  ],
  gambar(g, t, d, a) {
    penuh(g, a.jendela!);
    g.fillStyle = "rgb(12 20 62 / 0.58)";
    g.fillRect(0, 0, W, H);
    if (t > 1.4)
      surat(g, d, {
        x: 70,
        y: 220,
        w: 580,
        h: 640,
        warna: "#fff",
        aksen: "#f5cd47",
        tangan: true,
        maks: 92,
      });
    if (t > AKHIR - 0.2)
      pasang(g, a.payung, 560, 960 + (1 - lontar(maju(t, AKHIR - 0.2, 0.6))) * 500, 260);
    const pudar = 1 - maju(t, AKHIR - 0.5, 0.5);
    if (pudar > 0) {
      const { lapis, kerja } = siapkanEmbun(d, a.jendela!);
      const k = kerja.getContext("2d")!;
      k.globalCompositeOperation = "copy";
      k.drawImage(lapis, 0, 0);
      k.globalCompositeOperation = "destination-out";
      k.lineCap = k.lineJoin = "round";
      for (let i = 0; i < 4; i++) {
        k.lineWidth = 6 + (i % 2) * 3;
        k.beginPath();
        k.moveTo(150 + i * 140, 570);
        k.lineTo(150 + i * 140, 570 + t * (60 + i * 26));
        k.stroke();
      }
      const p = maju(t, 1.5, 2.8) * 11;
      if (p > 0) {
        k.lineWidth = 150;
        k.beginPath();
        k.moveTo(40, 130);
        for (let i = 1; i <= Math.ceil(p); i++) {
          const f = Math.min(1, p - i + 1);
          const x0 = i % 2 ? 40 : 680;
          k.lineTo(x0 + (i % 2 ? 640 : -640) * f, 130 + (i - 1 + f) * 95);
        }
        k.stroke();
      }
      g.globalAlpha = pudar;
      g.drawImage(kerja, 0, 0);
      g.globalAlpha = 1;
    } else merek(g, "#fff");
  },
};

const HIAS = ["hati", "bulat", "bunga", "bintang", "senyum", "bulat"];
const gelang: Klip = {
  aset: () => ["kain", "kubus", ...new Set(HIAS)],
  suara: [
    [0, sfx.koin],
    ...Array.from(
      { length: 7 },
      (_, i) => [1.6 + i * 0.22, () => sfx.manik(i)] as [number, () => void],
    ),
    [3.6, () => sfx.manik(7)],
    [AKHIR, sfx.hore],
  ],
  gambar(g, t, d, a) {
    penuh(g, a.kain!);
    const huruf = hurufManik(d.untuk);
    const N = 24;
    const R = 292;
    const m = ((TAU * R) / N) * 0.98;
    const awal = Math.floor((N - huruf.length) / 2);
    const s = Math.min(96, 640 / huruf.length);
    const bulat = halus(maju(t, 3.5, 1));
    const cx = W / 2;
    const cy = 640;
    g.strokeStyle = "#d81e2c";
    g.lineWidth = 6;
    if (t > 1.2) {
      g.beginPath();
      if (bulat < 0.5) {
        g.moveTo(0, cy);
        g.lineTo(W, cy);
      } else g.arc(cx, cy, R, 0, TAU);
      g.stroke();
    }
    const manik = (n: number, h?: string) => {
      const sudut = ((n - awal - (huruf.length - 1) / 2) / N) * TAU;
      const x1 = cx + Math.sin(sudut) * R;
      const y1 = cy + Math.cos(sudut) * R;
      const i = n - awal;
      let x = x1;
      let y = y1;
      let r = -sudut;
      let u = m;
      if (h) {
        const masuk = lontar(maju(t, 1.5 + i * 0.22 * (7 / Math.max(7, huruf.length)), 0.35));
        const x0 = cx + (i - (huruf.length - 1) / 2) * s;
        x = x0 + (x1 - x0) * bulat;
        y = cy + (1 - masuk) * 800 + (y1 - cy) * bulat;
        r = (1 - masuk) * 3 - sudut * bulat;
        u = s + (m - s) * bulat;
      } else u = m * lontar(maju(t, 3.8 + ((n + N - awal) % N) * 0.025, 0.35));
      if (u <= 1 || (!h && t < 3.8)) return;
      pasang(g, a[h ? "kubus" : HIAS[n % 6]!], x, y, u, r);
      if (h) {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        g.font = `800 ${u * 0.56}px ${JUDUL}`;
        g.textAlign = "center";
        g.fillStyle = INK;
        g.fillText(h, 0, u * 0.2);
        g.restore();
      }
    };
    for (let n = 0; n < N; n++) manik(n, huruf[n - awal]);
    if (t > AKHIR) {
      g.globalAlpha = maju(t, AKHIR, 0.4);
      surat(g, d, {
        x: cx,
        y: cy - 200,
        w: 430,
        h: 420,
        warna: INK,
        aksen: "#a80f3c",
        tangan: true,
        tengah: true,
        maks: 66,
      });
      g.globalAlpha = 1;
      merek(g, INK);
    }
    pembuka(g, t, d, INK);
  },
};

let titikNama: { kunci: string; titik: [number, number][] } | undefined;
function namaJadiTitik(nama: string) {
  if (titikNama?.kunci === nama) return titikNama.titik;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = 300;
  const k = c.getContext("2d", { willReadFrequently: true })!;
  let px = 260;
  do k.font = `800 ${(px -= 6)}px ${JUDUL}`;
  while (k.measureText(nama).width > W * 0.86 && px > 40);
  k.textAlign = "center";
  k.fillText(nama, W / 2, 200);
  const data = k.getImageData(0, 0, W, 300).data;
  const jarak = Math.max(5, Math.round(px / 17));
  const titik: [number, number][] = [];
  for (let y = 0; y < 300; y += jarak)
    for (let x = 0; x < W; x += jarak) if (data[(y * W + x) * 4 + 3]! > 128) titik.push([x, y]);
  titikNama = { kunci: nama, titik };
  return titik;
}
function ledakan(g: G, t: number, x: number, y: number, warna: string, hati = false) {
  if (t < 0 || t > 2) return;
  const jauh = 330 * (1 - Math.exp(-t * 2.4));
  g.globalAlpha = jepit((2 - t) / 1.2);
  for (let i = 0; i < 110; i++) {
    const s = (i / 110) * TAU;
    const j = jauh * (i % 3 ? 1 : 0.55);
    const dx = hati ? Math.sin(s) ** 3 : Math.cos(s);
    const dy = hati
      ? -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) / 16
      : Math.sin(s);
    g.fillStyle = i % 4 ? warna : "#fffaf0";
    for (let e = 0; e < 4; e++) {
      const k = 1 - e * 0.05;
      g.beginPath();
      g.arc(x + dx * j * k, y + dy * j * k + 45 * t * t, 4 - e * 0.8, 0, TAU);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}
const kembang: Klip = {
  aset: () => ["kampung", "roket"],
  suara: [
    [1.2, sfx.luncur],
    [2.1, sfx.ledak],
    [2.6, sfx.ledak],
    [AKHIR + 0.4, sfx.hore],
    [6.4, sfx.ledak],
    [7.6, sfx.ledak],
  ],
  gambar(g, t, d, a) {
    penuh(g, a.kampung!);
    const luncur = maju(t, 1.2, 0.9);
    if (t < 2.1)
      pasang(
        g,
        a.roket,
        W / 2,
        1010 - luncur * luncur * 620 + (1 - lontar(maju(t, 0.2, 0.4))) * 600,
        460,
      );
    ledakan(g, t - 2.1, W / 2, 420, "#f5cd47");
    ledakan(g, t - 2.6, 200, 620, "#ff9ec4", true);
    const kumpul = 1 - Math.exp(-Math.max(0, t - 2.1) * 4.5);
    const hilang = 1 - maju(t, AKHIR - 0.4, 0.5);
    if (t > 2.1 && hilang > 0) {
      namaJadiTitik(d.untuk).forEach(([x, y], i) => {
        g.globalAlpha = hilang * (0.7 + 0.3 * Math.sin(t * 14 + i * 1.7));
        g.fillStyle = ["#f5cd47", "#ff9ec4", "#b9d2f0"][Math.floor((x / W) * 3)]!;
        g.beginPath();
        g.arc(
          W / 2 + (x - W / 2) * kumpul,
          420 + (y - 150) * kumpul + (1 - hilang) * 60,
          3.6,
          0,
          TAU,
        );
        g.fill();
      });
      g.globalAlpha = 1;
    }
    if (t > AKHIR) {
      ledakan(g, t - 6.4, 190, 1040, "#b9d2f0");
      ledakan(g, t - 7.6, 540, 1020, "#ff9ec4", true);
      g.globalAlpha = maju(t, AKHIR, 0.5);
      surat(g, d, { x: 60, y: 220, w: 600, h: 620, warna: "#fffaf0", aksen: "#f5cd47", maks: 66 });
      g.globalAlpha = 1;
      merek(g, "#fffaf0");
    }
    pembuka(g, t, d, "#fffaf0");
  },
};

export const KLIP = { capit, seblak, kaca, gelang, kembang };
