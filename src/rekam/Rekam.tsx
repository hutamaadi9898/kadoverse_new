import { useCallback, useState } from "react";
import type { GiftData } from "@/gifts/types";
import { rekam, type Hasil } from "./rekam";

type Tahap = { t: "rekam" } | { t: "gagal" } | { t: "jadi"; hasil: Hasil; url: string };

function Layar({
  data,
  hasil,
  pesan,
  onTahap,
}: {
  data: GiftData;
  hasil: string[];
  pesan: boolean;
  onTahap: (t: Tahap) => void;
}) {
  const pasang = useCallback((el: HTMLCanvasElement) => {
    const { giftId, untuk, dari, pesan: isi } = data;
    return rekam(
      el,
      { giftId, untuk, dari, pesan: isi, hasil, tampilkanPesan: pesan },
      {
        onMaju: (p) => el.parentElement?.style.setProperty("--maju", String(p)),
        onJadi: (h) => onTahap({ t: "jadi", hasil: h, url: URL.createObjectURL(h.file) }),
        onGagal: () => onTahap({ t: "gagal" }),
      },
    );
  }, []);
  return <canvas ref={pasang} className="rekam-layar" />;
}

/** Bikin klip Story dari kado, pratinjau, lalu bagikan lewat menu HP. Semuanya di perangkat penerima. */
export default function Rekam({
  hasil,
  onTutup,
  ...data
}: GiftData & { hasil: string[]; onTutup: () => void }) {
  const [tahap, setTahap] = useState<Tahap>({ t: "rekam" });
  const [pesan, setPesan] = useState(true);
  const [ke, setKe] = useState(0);
  const [info, setInfo] = useState("");

  const buka = useCallback((el: HTMLDialogElement) => {
    el.showModal();
    return () => el.close();
  }, []);
  const ulang = () => {
    if (tahap.t === "jadi") URL.revokeObjectURL(tahap.url);
    setInfo("");
    setTahap({ t: "rekam" });
    setKe((n) => n + 1);
  };
  const tutup = () => {
    if (tahap.t === "jadi") URL.revokeObjectURL(tahap.url);
    onTutup();
  };
  const simpan = (url: string, file: File) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
  };
  const bagikan = async (url: string, file: File) => {
    if (!navigator.canShare?.({ files: [file] })) {
      simpan(url, file);
      setInfo(
        "Browser ini belum bisa langsung bagikan, jadi filenya disimpan. Tinggal unggah dari Instagram.",
      );
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        simpan(url, file);
        setInfo("Gagal buka menu bagikan, jadi filenya disimpan. Tinggal unggah dari Instagram.");
      }
    }
  };

  return (
    <dialog
      ref={buka}
      className="rekam"
      aria-label="Jadiin Story"
      onCancel={(e) => {
        e.preventDefault();
        tutup();
      }}
    >
      <div className="rekam-dalam">
        <div className="rekam-atas">
          <span>{tahap.t === "jadi" ? "Siap diposting" : "Lagi direkam"}</span>
          <button type="button" onClick={tutup}>
            Tutup
          </button>
        </div>

        {tahap.t === "rekam" && (
          <>
            <Layar key={ke} data={data} hasil={hasil} pesan={pesan} onTahap={setTahap} />
            <div className="rekam-jalan" />
            <p className="rekam-info">Tunggu bentar, jangan pindah aplikasi dulu.</p>
          </>
        )}
        {tahap.t === "gagal" && (
          <>
            <p className="rekam-info my-auto text-lg">Rekamannya kepotong. Coba sekali lagi, ya.</p>
            <button type="button" className="tombol w-full" onClick={ulang}>
              Rekam ulang
            </button>
          </>
        )}
        {tahap.t === "jadi" && (
          <>
            {tahap.hasil.jenis === "video" ? (
              <video className="rekam-layar" src={tahap.url} autoPlay loop muted playsInline />
            ) : (
              <img className="rekam-layar" src={tahap.url} alt="Pratinjau gambar Story" />
            )}
            <label className="rekam-pesan">
              <input
                type="checkbox"
                checked={pesan}
                onChange={(e) => {
                  setPesan(e.target.checked);
                  ulang();
                }}
              />
              Tampilin isi pesannya
            </label>
            <div className="rekam-aksi">
              <button
                type="button"
                className="tombol"
                onClick={() => bagikan(tahap.url, tahap.hasil.file)}
              >
                Bagikan
              </button>
              <button
                type="button"
                className="tombol tombol-polos"
                onClick={() => simpan(tahap.url, tahap.hasil.file)}
              >
                Simpan
              </button>
            </div>
            <p className="rekam-info" role="status">
              {info || "Ketuk Bagikan, terus pilih Instagram, TikTok, atau WhatsApp."}
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
