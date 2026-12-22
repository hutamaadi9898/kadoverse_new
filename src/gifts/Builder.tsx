import { useRef, useState, type SubmitEvent } from "react";
import type { GiftDef } from "./catalog";
import { LIMITS } from "./schema";

type Status =
  | { tahap: "isi" | "kirim"; galat?: string; field?: string }
  | { tahap: "jadi"; link: string; untuk: string };

export default function Builder({ gift, buat }: { gift: GiftDef; buat: string }) {
  const [status, setStatus] = useState<Status>({ tahap: "isi" });
  const [disalin, setDisalin] = useState(false);
  const pesan = useRef<HTMLTextAreaElement>(null);

  const kirim = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const isi = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus({ tahap: "kirim" });
    try {
      const res = await fetch("/api/kado", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ giftId: gift.id, ...isi }),
      });
      const data = (await res.json()) as { slug?: string; error?: string; field?: string };
      if (!data.slug) {
        setStatus({ tahap: "isi", galat: data.error, field: data.field });
        if (data.field) form.querySelector<HTMLElement>(`[name="${data.field}"]`)?.focus();
        return;
      }
      setStatus({
        tahap: "jadi",
        link: `${location.origin}/g/${data.slug}`,
        untuk: isi.untuk!.trim(),
      });
      scrollTo(0, 0);
    } catch {
      setStatus({ tahap: "isi", galat: "Koneksinya putus. Isianmu masih aman, coba lagi ya." });
    }
  };

  if (status.tahap === "jadi") {
    const salin = async () => {
      try {
        await navigator.clipboard.writeText(status.link);
        setDisalin(true);
      } catch {
        prompt("Salin link ini:", status.link);
      }
    };
    return (
      <div className="jadi">
        <h1 className="display">Jadi! Kirim ke {status.untuk}</h1>
        <p className="jadi-link">{status.link}</p>
        <a
          className="tombol"
          href={`https://wa.me/?text=${encodeURIComponent(`Ada kado buat ${status.untuk}, buka ya: ${status.link}`)}`}
        >
          Kirim lewat WhatsApp
        </a>
        <button type="button" className="tombol tombol-polos" onClick={salin}>
          {disalin ? "Link tersalin" : "Salin link"}
        </button>
        <a className="tautan" href={status.link}>
          Lihat kadonya
        </a>
        <p className="kecil">Simpan link-nya. Kadonya cuma bisa dibuka dari situ.</p>
      </div>
    );
  }

  const salah = (f: string) => (status.field === f ? true : undefined);
  return (
    <form className="isian" onSubmit={kirim}>
      <label>
        Nama dia
        <input
          name="untuk"
          defaultValue={buat}
          required
          maxLength={LIMITS.nama}
          autoComplete="off"
          enterKeyHint="next"
          placeholder="Nadia"
          aria-invalid={salah("untuk")}
        />
      </label>
      <div>
        <label htmlFor="pesan">Pesan kamu</label>
        <div className="contoh" role="group" aria-label="Contoh pesan">
          {gift.presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                pesan.current!.value = p.text;
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <textarea
          id="pesan"
          ref={pesan}
          name="pesan"
          required
          maxLength={LIMITS.pesan}
          rows={5}
          placeholder="Tulis sendiri, atau ketuk contoh di atas"
          aria-invalid={salah("pesan")}
        />
      </div>
      <label>
        Nama kamu
        <input
          name="dari"
          required
          maxLength={LIMITS.nama}
          autoComplete="given-name"
          enterKeyHint="done"
          placeholder="Raka"
          aria-invalid={salah("dari")}
        />
      </label>
      <p role="alert" className="galat">
        {status.galat}
      </p>
      <button className="tombol" disabled={status.tahap === "kirim"}>
        {status.tahap === "kirim" ? "Lagi dibungkus…" : "Bikin link-nya"}
      </button>
    </form>
  );
}
