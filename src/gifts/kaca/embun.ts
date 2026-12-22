import gsap from "gsap";
import { sfx } from "@/lib/suara";

const KOLOM = 14;
const BARIS = 22;

/** Lapisan embun di kanvas: digambar sekali, lalu dihapus oleh jari dan tetes air. */
export function pasangEmbun(
  kanvas: HTMLCanvasElement,
  o: { nama: string; latar: string; onUsap: () => void; onBersih: () => void },
) {
  const g = kanvas.getContext("2d")!;
  const dpr = Math.min(devicePixelRatio, 2);
  const w = kanvas.clientWidth;
  const h = kanvas.clientHeight;
  kanvas.width = w * dpr;
  kanvas.height = h * dpr;
  g.scale(dpr, dpr);
  const kena = new Set<number>();
  let selesai = false;
  let akhir: { x: number; y: number } | undefined;

  const hapus = (x0: number, y0: number, x1: number, y1: number, lebar: number) => {
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineWidth = lebar;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1 + 0.01);
    g.stroke();
    g.globalCompositeOperation = "source-over";
  };

  const tetes = (x: number, y: number, r = 2 + Math.random() * 2.5) => {
    const t = { y };
    let lama = y;
    ctx.add(() => {
      gsap.to(t, {
        y: y + 60 + Math.random() * h * 0.45,
        duration: 1.6 + Math.random() * 2.2,
        ease: "power1.in",
        onUpdate: () => {
          hapus(x + Math.sin(t.y / 17) * 1.3, lama, x + Math.sin(t.y / 17) * 1.3, t.y, r * 2);
          lama = t.y;
        },
      });
    });
  };
  const ctx = gsap.context(() => {});

  const lukis = (img?: HTMLImageElement) => {
    g.fillStyle = "#a9bdd6";
    g.fillRect(0, 0, w, h);
    if (img) {
      // Kabur murah: kecilkan sampai 14 px lalu besarkan lagi.
      const kecil = document.createElement("canvas");
      kecil.width = 14;
      kecil.height = 24;
      kecil.getContext("2d")!.drawImage(img, 0, 0, 14, 24);
      g.imageSmoothingQuality = "high";
      g.drawImage(kecil, 0, 0, w, h);
      g.fillStyle = "rgb(198 212 230 / 0.66)";
      g.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < (w * h) / 120; i++) {
      const r = Math.random() ** 5 * 3 + 0.4;
      g.fillStyle = Math.random() > 0.5 ? "rgb(255 255 255 / 0.4)" : "rgb(60 85 125 / 0.22)";
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, r, 0, 7);
      g.fill();
    }
    // Nama sudah tertulis jari di embunnya.
    let ukuran = 150;
    g.textAlign = "center";
    g.textBaseline = "middle";
    do g.font = `700 ${(ukuran -= 4)}px "Caveat Variable", cursive`;
    while (g.measureText(o.nama).width > w * 0.8 && ukuran > 30);
    g.globalCompositeOperation = "destination-out";
    g.save();
    g.translate(w / 2, h * 0.36);
    g.rotate(-0.06);
    g.fillText(o.nama, 0, 0);
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.strokeText(o.nama, 0, 0);
    g.restore();
    g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 4; i++) tetes(w * (0.2 + i * 0.2), h * 0.36 + ukuran * 0.25);
    kanvas.dataset.siap = "";
  };

  const img = new Image();
  img.src = o.latar;
  void Promise.allSettled([
    img.decode(),
    document.fonts.load('700 100px "Caveat Variable"', o.nama),
  ]).then(
    ([gambar]) => kanvas.isConnected && lukis(gambar.status === "fulfilled" ? img : undefined),
  );

  const bersihkan = () => {
    if (selesai) return;
    selesai = true;
    ctx.add(() => gsap.to(kanvas, { opacity: 0, duration: 0.9, onComplete: o.onBersih }));
  };

  let bunyi = 0;
  const posisi = (e: PointerEvent) => {
    const r = kanvas.getBoundingClientRect();
    return { x: e.clientX - r.x, y: e.clientY - r.y };
  };
  const usap = (e: PointerEvent) => {
    if (!akhir) return;
    const p = posisi(e);
    hapus(akhir.x, akhir.y, p.x, p.y, 62);
    const jarak = Math.hypot(p.x - akhir.x, p.y - akhir.y);
    const langkah = Math.ceil(jarak / 12) || 1;
    for (let i = 0; i <= langkah; i++) {
      const cx = Math.floor(((akhir.x + ((p.x - akhir.x) * i) / langkah) / w) * KOLOM);
      const cy = Math.floor(((akhir.y + ((p.y - akhir.y) * i) / langkah) / h) * BARIS);
      for (const dx of [0, 1]) kena.add(cy * KOLOM + Math.min(KOLOM - 1, Math.max(0, cx + dx)));
    }
    akhir = p;
    if (e.timeStamp - bunyi > 130) {
      bunyi = e.timeStamp;
      sfx.usap();
    }
    if (kena.size > KOLOM * BARIS * 0.42) bersihkan();
  };
  const sinyal = new AbortController();
  const opsi = { signal: sinyal.signal };
  kanvas.addEventListener(
    "pointerdown",
    (e) => {
      kanvas.setPointerCapture(e.pointerId);
      akhir = posisi(e);
      o.onUsap();
      usap(e);
    },
    opsi,
  );
  kanvas.addEventListener("pointermove", usap, opsi);
  for (const n of ["pointerup", "pointercancel"] as const)
    kanvas.addEventListener(
      n,
      () => {
        if (akhir && !selesai) tetes(akhir.x, akhir.y + 28);
        akhir = undefined;
      },
      opsi,
    );

  return { bersihkan, lepas: () => (sinyal.abort(), ctx.revert()) };
}
