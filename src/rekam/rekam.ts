import { derau, jalurRekam } from "@/lib/suara";
import { DURASI, H, KLIP, W, type IsiKlip } from "./klip";

export interface Hasil {
  file: File;
  jenis: "video" | "gambar";
}

/** Instagram menerima MP4 H.264. Browser yang tidak bisa membuatnya (mis. Firefox) mendapat gambar Story. */
const jenisVideo = () =>
  typeof MediaRecorder === "undefined"
    ? undefined
    : [
        "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
        "video/mp4;codecs=avc1,mp4a.40.2",
        "video/mp4;codecs=avc1",
      ].find((j) => MediaRecorder.isTypeSupported(j));

const muat = async (nama: string) => {
  const im = new Image();
  im.src = `/kado/${nama}.webp`;
  await im.decode();
  return [nama, im] as const;
};

/** Gambar klip ke kanvas sambil direkam (waktu nyata). Mengembalikan fungsi pembatal. */
export function rekam(
  kanvas: HTMLCanvasElement,
  isi: IsiKlip,
  o: { onMaju: (p: number) => void; onJadi: (h: Hasil) => void; onGagal: () => void },
) {
  let batal = false;
  let bersihkan = () => {};
  const nama = `kado-${isi.giftId}-buat-${isi.untuk.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  const jalan = async () => {
    const klip = KLIP[isi.giftId];
    const [pasangan] = await Promise.all([
      Promise.all([...new Set(klip.aset(isi))].map(muat)),
      document.fonts.load('condensed 800 80px "Bricolage Grotesque Variable"', isi.untuk),
      document.fonts.load('500 40px "Bricolage Grotesque Variable"', isi.pesan),
      document.fonts.load('700 80px "Caveat Variable"', isi.pesan),
    ]);
    if (batal) return;
    const aset = Object.fromEntries(pasangan);
    kanvas.width = W;
    kanvas.height = H;
    const g = kanvas.getContext("2d", { alpha: false })!;
    const jenis = jenisVideo();

    if (!jenis) {
      klip.gambar(g, DURASI, isi, aset);
      const blob = await new Promise<Blob | null>((r) => kanvas.toBlob(r, "image/png"));
      if (batal) return;
      if (!blob) throw new Error("toBlob kosong");
      o.onJadi({ jenis: "gambar", file: new File([blob], `${nama}.png`, { type: "image/png" }) });
      return;
    }

    klip.gambar(g, 0, isi, aset);
    const suara = jalurRekam();
    const arus = kanvas.captureStream(30);
    suara?.trek.forEach((t) => arus.addTrack(t));
    const perekam = new MediaRecorder(arus, { mimeType: jenis, videoBitsPerSecond: 6_000_000 });
    const potongan: Blob[] = [];
    perekam.ondataavailable = (e) => void potongan.push(e.data);
    perekam.onstop = () => {
      if (batal) return;
      const blob = new Blob(potongan, { type: "video/mp4" });
      if (blob.size)
        o.onJadi({ jenis: "video", file: new File([blob], `${nama}.mp4`, { type: "video/mp4" }) });
      else o.onGagal();
    };
    perekam.onerror = () => !batal && o.onGagal();

    let raf = 0;
    let ke = 0;
    const hentikanHujan = isi.giftId === "kaca" ? derau(1100, 0.09) : undefined;
    // Pindah aplikasi menghentikan gambar: lebih baik diulang daripada videonya macet di tengah.
    const tersembunyi = () => {
      if (!document.hidden || batal) return;
      batal = true;
      bersihkan();
      o.onGagal();
    };
    document.addEventListener("visibilitychange", tersembunyi);
    bersihkan = () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", tersembunyi);
      if (perekam.state !== "inactive") perekam.stop();
      arus.getVideoTracks().forEach((t) => t.stop());
      hentikanHujan?.();
      suara?.lepas();
      bersihkan = () => {};
    };
    perekam.start();
    const mulai = performance.now();
    const bingkai = (kini: number) => {
      const t = Math.max(0, (kini - mulai) / 1000);
      while (klip.suara[ke] && klip.suara[ke]![0] <= t) klip.suara[ke++]![1]();
      klip.gambar(g, Math.min(t, DURASI), isi, aset);
      o.onMaju(Math.min(1, t / DURASI));
      if (t < DURASI) raf = requestAnimationFrame(bingkai);
      else bersihkan();
    };
    raf = requestAnimationFrame(bingkai);
  };

  jalan().catch((e) => {
    console.error("[rekam]", e);
    bersihkan();
    if (!batal) o.onGagal();
  });
  return () => {
    batal = true;
    bersihkan();
  };
}
