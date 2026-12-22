import { useRef, useState, type SubmitEvent } from "react";
import { HARGA, rupiah } from "@/config/harga";
import type { GiftDef } from "./catalog";
import { LIMITS } from "./schema";

interface Status {
  tahap: "isi" | "kirim";
  galat?: string;
  field?: string;
}

export default function Builder({
  gift,
  buat,
  uji,
}: {
  gift: GiftDef;
  buat: string;
  uji: boolean;
}) {
  const [status, setStatus] = useState<Status>({ tahap: "isi" });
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
      const data = (await res.json()) as { bayar?: string; error?: string; field?: string };
      if (!data.bayar) {
        setStatus({ tahap: "isi", galat: data.error, field: data.field });
        if (data.field) form.querySelector<HTMLElement>(`[name="${data.field}"]`)?.focus();
        return;
      }
      location.assign(data.bayar);
    } catch {
      setStatus({ tahap: "isi", galat: "Koneksinya putus. Isianmu masih aman, coba lagi ya." });
    }
  };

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
        {status.tahap === "kirim" ? "Lagi dibungkus…" : `Bayar ${rupiah(HARGA)}`}
      </button>
      <p className="kecil">
        {uji
          ? "Mode uji coba: belum ada uang sungguhan yang ditagih."
          : "Bayarnya lewat Midtrans. Link kadonya langsung muncul begitu lunas."}
      </p>
    </form>
  );
}
