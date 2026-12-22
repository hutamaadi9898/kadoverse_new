import { useCallback, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { getar, sfx } from "@/lib/suara";
import { Pesan } from "../Pesan";
import type { SceneProps } from "../types";
import "./seblak.css";

const TOPPING = [
  { id: "kerupuk", nama: "Kerupuk", x: 32, y: 36 },
  { id: "ceker", nama: "Ceker", x: 64, y: 62 },
  { id: "telur", nama: "Telur", x: 62, y: 33 },
  { id: "bakso", nama: "Bakso", x: 34, y: 63 },
  { id: "sosis", nama: "Sosis", x: 49, y: 48 },
  { id: "sawi", nama: "Sawi", x: 49, y: 74 },
] as const;
type Topping = (typeof TOPPING)[number];
const MINIMAL = 3;
const PUTARAN = 2.5;

function Cemplung({ t, dari }: { t: Topping; dari: DOMRect }) {
  const [awal] = useState(dari);
  const pasang = useCallback(
    (el: HTMLImageElement) => {
      const r = el.getBoundingClientRect();
      const x = awal.x + awal.width / 2 - (r.x + r.width / 2);
      const y = awal.y + awal.height / 2 - (r.y + r.height / 2);
      const tl = gsap
        .timeline()
        .fromTo(el, { x, rotation: -140 }, { x: 0, rotation: 0, duration: 0.55, ease: "none" }, 0)
        .fromTo(el, { y }, { y: 0, duration: 0.55, ease: "back.in(1.6)" }, 0)
        .call(() => (sfx.plung(), getar(15)))
        .fromTo(el, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: "elastic.out(1,.4)" });
      return () => void tl.kill();
    },
    [awal],
  );
  return (
    <img
      ref={pasang}
      src={`/kado/${t.id}.webp`}
      alt={t.nama}
      className="isi"
      style={{ left: `${t.x}%`, top: `${t.y}%` }}
    />
  );
}

export default function Seblak({ onSelesai, ...data }: SceneProps) {
  const [isi, setIsi] = useState<{ t: Topping; dari: DOMRect }[]>([]);
  const [tahap, setTahap] = useState<"topping" | "aduk" | "saji">("topping");
  const kuah = useRef<HTMLDivElement>(null);
  const takar = useRef<HTMLDivElement>(null);
  const putar = useRef({ derajat: 0, total: 0, sudut: 0, bunyi: 0 });

  const tambahPutaran = (d: number) => {
    const p = putar.current;
    if (p.total >= PUTARAN * 360) return;
    p.derajat += d;
    p.total += Math.abs(d);
    if (p.total - p.bunyi > 70) {
      p.bunyi = p.total;
      sfx.aduk();
    }
    gsap.to(kuah.current, { rotation: p.derajat, duration: 0.35, overwrite: true });
    takar.current?.style.setProperty("--penuh", String(Math.min(1, p.total / (PUTARAN * 360))));
    if (p.total >= PUTARAN * 360) gsap.delayedCall(0.5, () => setTahap("saji"));
  };
  const sudut = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180) / Math.PI
    );
  };

  const sajikan = useCallback(
    (el: HTMLDivElement) => {
      sfx.hore();
      getar([20, 40, 20]);
      const c = gsap.context(() => {
        gsap
          .timeline({ onComplete: () => onSelesai(isi.map((x) => x.t.id)) })
          .from(".mangkuk", { y: "70vh", rotation: -10, duration: 0.8, ease: "back.out(1.3)" })
          .from(".alas", { yPercent: 115, duration: 0.7, ease: "power3.out" }, 0.45);
      }, el);
      return () => c.revert();
    },
    [isi],
  );

  if (tahap === "saji")
    return (
      <div className="seblak-saji" ref={sajikan}>
        <div className="mangkuk">
          <span className="uap" />
          <span className="uap" />
          <span className="uap" />
          <img src="/kado/mangkuk.webp" alt="Semangkuk seblak" />
        </div>
        <div className="alas">
          <Pesan {...data} />
          <p className="racikan">
            Racikan {data.untuk}: {isi.map((i) => i.t.nama.toLowerCase()).join(", ")}
          </p>
        </div>
      </div>
    );

  const aduk = tahap === "aduk";
  const kurang = MINIMAL - isi.length;
  return (
    <div className="seblak">
      <p className="seblak-judul" aria-live="polite">
        {aduk
          ? "Putar wajannya!"
          : kurang > 0
            ? `Cemplungin ${kurang} topping${isi.length ? " lagi" : ""}`
            : "Mau nambah, atau aduk?"}
      </p>
      <div
        className="wajan"
        data-aduk={aduk || undefined}
        onPointerDown={(e) => {
          if (!aduk) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          putar.current.sudut = sudut(e);
        }}
        onPointerMove={(e) => {
          if (!aduk || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const s = sudut(e);
          const d = ((s - putar.current.sudut + 540) % 360) - 180;
          putar.current.sudut = s;
          tambahPutaran(d);
        }}
      >
        <img src="/kado/wajan.webp" alt="" className="wajan-gambar" draggable={false} />
        <div className="kuah" ref={kuah}>
          {isi.map((i) => (
            <Cemplung key={i.t.id} {...i} />
          ))}
        </div>
      </div>
      {aduk ? (
        <div className="aduk-panel">
          <div className="takar" ref={takar} />
          <button type="button" className="tombol tombol-polos" onClick={() => tambahPutaran(110)}>
            Aduk
          </button>
        </div>
      ) : (
        <>
          <ul className="nampan">
            {TOPPING.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  disabled={isi.some((i) => i.t.id === t.id)}
                  onClick={(e) => {
                    const dari = e.currentTarget.firstElementChild!.getBoundingClientRect();
                    setIsi((s) => (s.some((i) => i.t.id === t.id) ? s : [...s, { t, dari }]));
                  }}
                >
                  <img src={`/kado/${t.id}.webp`} alt="" draggable={false} />
                  {t.nama}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="tombol"
            disabled={kurang > 0}
            onClick={() => (sfx.klik(), setTahap("aduk"))}
          >
            Aduk sekarang
          </button>
        </>
      )}
    </div>
  );
}
