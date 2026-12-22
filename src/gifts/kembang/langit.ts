import { tenang } from "@/lib/suara";

interface Titik {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Titik nama: terbang ke tujuan, bertahan, lalu gugur. */
  tx?: number;
  ty?: number;
  umur: number;
  mati: number;
  warna: string;
  r: number;
}
export type Bentuk = "bola" | "hati";
export const WARNA = ["#f5cd47", "#ff9ec4", "#b9d2f0", "#ff5a4d", "#fffaf0"];

export function pasangLangit(kanvas: HTMLCanvasElement) {
  const g = kanvas.getContext("2d")!;
  const dpr = Math.min(devicePixelRatio, 2);
  const w = kanvas.clientWidth;
  const h = kanvas.clientHeight;
  kanvas.width = w * dpr;
  kanvas.height = h * dpr;
  g.scale(dpr, dpr);
  const hemat = tenang() ? 0.35 : 1;
  let titik: Titik[] = [];
  let raf = 0;
  let lama = 0;

  const gambar = (now: number) => {
    const dt = Math.min(0.033, (now - lama) / 1000 || 0.016);
    lama = now;
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "rgb(0 0 0 / 0.2)";
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    titik = titik.filter((t) => (t.umur += dt) < t.mati);
    for (const t of titik) {
      const sisa = t.mati - t.umur;
      if (t.tx !== undefined && t.ty !== undefined && sisa > 1) {
        const k = 1 - Math.exp(-dt * 5.5);
        t.x += (t.tx - t.x) * k;
        t.y += (t.ty - t.y) * k;
      } else {
        const seret = Math.exp(-dt * 1.7);
        t.vx *= seret;
        t.vy = t.vy * seret + 70 * dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
      }
      g.globalAlpha = Math.min(1, sisa) * (0.65 + Math.random() * 0.35);
      g.fillStyle = t.warna;
      g.beginPath();
      g.arc(t.x, t.y, t.r, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    if (titik.length) raf = requestAnimationFrame(gambar);
    else {
      g.clearRect(0, 0, w, h);
      raf = 0;
    }
  };
  const jalan = () => {
    if (!raf) {
      lama = performance.now();
      raf = requestAnimationFrame(gambar);
    }
  };

  return {
    w,
    h,
    ledak(x: number, y: number, bentuk: Bentuk, warna: string, besar = 1) {
      const n = Math.round(130 * hemat * besar);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        let vx = Math.cos(a);
        let vy = Math.sin(a);
        let laju = 300 * besar * (i % 3 ? 1 : 0.55) * (0.88 + Math.random() * 0.2);
        if (bentuk === "hati") {
          vx = (16 * Math.sin(a) ** 3) / 16;
          vy =
            -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
          laju = 300 * besar * (i % 3 ? 1 : 0.6);
        }
        titik.push({
          x,
          y,
          vx: vx * laju,
          vy: vy * laju,
          umur: 0,
          mati: 1.7 + Math.random() * 0.7,
          warna: i % 4 ? warna : "#fffaf0",
          r: 1.7,
        });
      }
      jalan();
    },
    nama(teks: string, y: number) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = 200;
      const k = c.getContext("2d", { willReadFrequently: true })!;
      let ukuran = 160;
      do k.font = `800 ${(ukuran -= 4)}px "Bricolage Grotesque Variable", sans-serif`;
      while (k.measureText(teks).width > w * 0.88 && ukuran > 20);
      k.textAlign = "center";
      k.textBaseline = "middle";
      k.fillText(teks, w / 2, 100);
      const px = k.getImageData(0, 0, w, 200).data;
      const jarak = Math.max(3, Math.round(ukuran / 17));
      for (let py = 0; py < 200; py += jarak)
        for (let x = 0; x < w; x += jarak) {
          if (px[(py * w + x) * 4 + 3]! < 128) continue;
          titik.push({
            x: w / 2,
            y,
            vx: (Math.random() - 0.5) * 60,
            vy: Math.random() * 30,
            tx: x,
            ty: y - 100 + py,
            umur: 0,
            mati: 4.3 + Math.random() * 0.8,
            warna: WARNA[Math.floor((x / w) * 3)]!,
            r: jarak * 0.36,
          });
        }
      jalan();
    },
    lepas: () => cancelAnimationFrame(raf),
  };
}
