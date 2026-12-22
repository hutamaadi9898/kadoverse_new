import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { getar, sfx } from "@/lib/suara";
import { Pesan } from "../Pesan";
import type { SceneProps } from "../types";
import { acak, hurufManik } from "./huruf";
import "./gelang.css";

const HIAS = ["hati", "bulat", "bunga", "bintang", "senyum", "bulat"];
const JUMLAH = 24;

const Manik = ({ huruf, hias }: { huruf?: string; hias?: string }) => (
  <span className="manik">
    <img src={`/kado/${hias ?? "kubus"}.webp`} alt="" draggable={false} />
    {huruf && <b>{huruf}</b>}
  </span>
);

/** Manik di tali: terbang dari kotak ke tempatnya saat pertama dipasang. */
function Terpasang({ huruf, dari }: { huruf: string; dari: DOMRect }) {
  const [awal] = useState(dari);
  const pasang = useCallback(
    (el: HTMLSpanElement) => {
      const r = el.getBoundingClientRect();
      const t = gsap.from(el, {
        x: awal.x - r.x,
        y: awal.y - r.y,
        rotation: 200,
        duration: 0.45,
        ease: "power2.out",
      });
      return () => void t.kill();
    },
    [awal],
  );
  return (
    <span ref={pasang} className="terpasang">
      <Manik huruf={huruf} />
    </span>
  );
}

export default function Gelang({ onSelesai, ...data }: SceneProps) {
  const [huruf] = useState(() => hurufManik(data.untuk));
  const [kotak] = useState(() => acak(huruf));
  const [pasang, setPasang] = useState<{ i: number; dari: DOMRect }[]>([]);
  const [jadi, setJadi] = useState(false);
  const berikut = huruf[pasang.length];
  const tray = useRef<HTMLUListElement>(null);

  const ambil = (i: number, el: HTMLElement) => {
    if (huruf[i] !== berikut) {
      sfx.salah();
      gsap.fromTo(el, { x: -7 }, { x: 0, duration: 0.45, ease: "elastic.out(1.4,.25)" });
      return;
    }
    sfx.manik(pasang.length);
    getar(12);
    setPasang([...pasang, { i, dari: el.getBoundingClientRect() }]);
    // Fokus papan ketik pindah ke manik berikutnya yang benar.
    if (el === document.activeElement)
      tray.current
        ?.querySelector<HTMLElement>(`button:not([data-i="${i}"]):not(:disabled)`)
        ?.focus({ preventScroll: true });
  };

  const lingkarkan = useCallback((el: HTMLDivElement) => {
    const c = gsap.context(() => {
      gsap
        .timeline({ onComplete: () => onSelesai() })
        .from(".cincin > .posisi", {
          x: 0,
          y: 0,
          scale: 0,
          rotation: 0,
          duration: 0.8,
          ease: "back.out(1.5)",
          stagger: { each: 0.035, onStart: () => sfx.manik(Math.floor(Math.random() * 8)) },
        })
        .call(() => (sfx.hore(), getar([20, 30, 40])))
        .from(".pesan > *", { opacity: 0, scale: 0.9, duration: 0.5, stagger: 0.15 });
    }, el);
    return () => c.revert();
  }, []);

  if (jadi) {
    const mulai = Math.floor((JUMLAH - huruf.length) / 2);
    return (
      <div className="gelang gelang-jadi" ref={lingkarkan}>
        <div className="cincin">
          {Array.from({ length: JUMLAH }, (_, n) => {
            const h = huruf[n - mulai];
            // Huruf ada di lengkung bawah, terbaca kiri ke kanan.
            const sudut = ((n - mulai - (huruf.length - 1) / 2) / JUMLAH) * Math.PI * 2;
            return (
              <span
                key={n}
                className="posisi"
                style={{
                  transform: `translate(calc(var(--r) * ${Math.sin(sudut).toFixed(4)}), calc(var(--r) * ${Math.cos(sudut).toFixed(4)})) rotate(${-sudut}rad)`,
                }}
              >
                {h ? <Manik huruf={h} /> : <Manik hias={HIAS[n % HIAS.length]} />}
              </span>
            );
          })}
          <Pesan {...data} />
        </div>
      </div>
    );
  }

  return (
    <div className="gelang">
      <p className="gelang-judul" aria-live="polite">
        {berikut
          ? pasang.length
            ? `Cari huruf ${berikut}`
            : "Ronce namamu di talinya"
          : "Pas! Tinggal diikat"}
      </p>
      <div className="tali" style={{ "--n": huruf.length + 2 } as React.CSSProperties}>
        <Manik hias="hati" />
        {huruf.map((h, i) => {
          const p = pasang[i];
          return p ? (
            <Terpasang key={i} huruf={h} dari={p.dari} />
          ) : (
            <span key={i} className="slot" data-berikut={i === pasang.length || undefined}>
              {h}
            </span>
          );
        })}
        <Manik hias="bunga" />
      </div>
      {berikut ? (
        <ul className="kotak" ref={tray}>
          {kotak.map((i) => {
            const habis = pasang.some((p) => p.i === i);
            return (
              <li key={i}>
                <button
                  type="button"
                  data-i={i}
                  disabled={habis}
                  aria-label={`Manik huruf ${huruf[i]}`}
                  onClick={(e) => ambil(i, e.currentTarget)}
                >
                  <Manik huruf={huruf[i]} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <button type="button" className="tombol" onClick={() => setJadi(true)}>
          Ikat gelangnya
        </button>
      )}
    </div>
  );
}
