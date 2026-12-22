import { useState } from "react";

/** Kado sudah lunas: link siap dikirim. */
export default function Jadi({ link, untuk }: { link: string; untuk: string }) {
  const [disalin, setDisalin] = useState(false);
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setDisalin(true);
    } catch {
      prompt("Salin link ini:", link);
    }
  };
  return (
    <div className="jadi">
      <h1 className="display">Jadi! Kirim ke {untuk}</h1>
      <p className="jadi-link">{link}</p>
      <a
        className="tombol"
        href={`https://wa.me/?text=${encodeURIComponent(`Ada kado buat ${untuk}, buka ya: ${link}`)}`}
      >
        Kirim lewat WhatsApp
      </a>
      <button type="button" className="tombol tombol-polos" onClick={salin}>
        {disalin ? "Link tersalin" : "Salin link"}
      </button>
      <a className="tautan" href={link}>
        Lihat kadonya
      </a>
      <p className="kecil">Simpan link-nya. Kadonya cuma bisa dibuka dari situ.</p>
    </div>
  );
}
