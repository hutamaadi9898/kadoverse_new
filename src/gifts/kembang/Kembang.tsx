import { useCallback, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { derau, getar, sfx } from "@/lib/suara";
import { Pesan } from "../Pesan";
import type { SceneProps } from "../types";
import { pasangLangit, WARNA } from "./langit";
import "./kembang.css";

const AJAKAN = ["Sulut roket pertama", "Satu lagi!", "Yang terakhir. Lihat ke atas."];

export default function Kembang({ onSelesai, ...data }: SceneProps) {
  const langit = useRef<ReturnType<typeof pasangLangit>>(undefined);
  const animasi = useRef<gsap.Context>(undefined);
  const akar = useRef<HTMLDivElement>(null);
  const [ke, setKe] = useState(0);
  const [terbang, setTerbang] = useState(false);

  const pasang = useCallback((el: HTMLCanvasElement) => {
    langit.current = pasangLangit(el);
    const c = gsap.context(() => {});
    animasi.current = c;
    return () => {
      c.revert();
      langit.current?.lepas();
    };
  }, []);

  const siapkan = useCallback((el: HTMLImageElement) => {
    const t = gsap.from(el, { yPercent: 70, duration: 0.5, ease: "back.out(1.6)" });
    return () => void t.kill();
  }, []);

  const sulut = () => {
    if (terbang) return;
    const L = langit.current!;
    const q = gsap.utils.selector(akar);
    setTerbang(true);
    const y = L.h * [0.34, 0.27, 0.3][ke]!;
    const x = L.w * [0.36, 0.64, 0.5][ke]!;
    let padam = () => {};
    animasi.current!.add(() => {
      gsap
        .timeline()
        .to(q(".korek"), { x: "-19vmin", y: "-3vmin", duration: 0.5, ease: "power2.inOut" })
        .call(() => {
          padam = derau(3800, 0.12, "highpass");
          getar([15, 30, 15, 30, 15]);
        })
        .set(q(".bunga-api"), { opacity: 1 })
        .to(q(".roket"), { x: 3, duration: 0.05, repeat: 17, yoyo: true })
        .call(() => (padam(), sfx.luncur()))
        .to(q(".korek"), { opacity: 0, duration: 0.2 })
        .to(
          q(".roket"),
          {
            y: -(L.h * 0.95 - y),
            x: x - L.w / 2,
            rotation: (x - L.w / 2) / 12,
            duration: 1,
            ease: "power2.in",
          },
          "<",
        )
        .set(q(".roket, .bunga-api"), { opacity: 0 })
        .call(() => {
          sfx.ledak();
          getar(120);
          if (ke === 2) {
            L.ledak(x, y, "bola", WARNA[0]!, 1.2);
            L.nama(data.untuk, y);
          } else L.ledak(x, y, ke ? "hati" : "bola", WARNA[ke]!, 1.1);
        })
        .fromTo(
          q(".kilat"),
          { opacity: 0.35 },
          { opacity: 0, duration: 0.6, immediateRender: false },
          "<",
        )
        .call(
          () => {
            setKe(ke + 1);
            setTerbang(false);
          },
          undefined,
          ke === 2 ? "+=3.4" : "+=0.7",
        );
    });
  };

  const tampilkan = useCallback((el: HTMLDivElement) => {
    sfx.hore();
    const t = gsap.from(el, { opacity: 0, y: 30, duration: 1, onComplete: () => onSelesai() });
    return () => void t.kill();
  }, []);

  const pencet = (e: PointerEvent<HTMLDivElement>) => {
    if (ke < 3) return;
    const r = e.currentTarget.getBoundingClientRect();
    langit.current?.ledak(
      e.clientX - r.x,
      e.clientY - r.y,
      Math.random() > 0.6 ? "hati" : "bola",
      gsap.utils.random(WARNA),
      0.6,
    );
    sfx.ledak();
  };

  return (
    <div className="kembang" ref={akar} onPointerDown={pencet}>
      <canvas ref={pasang} className="langit" aria-hidden="true" />
      <div className="kilat" />
      {ke < 3 ? (
        <>
          <div className="kembang-atas">
            <p aria-live="polite">{terbang ? "" : AJAKAN[ke]}</p>
          </div>
          <div className="landasan" key={ke}>
            <span className="roket">
              <img ref={siapkan} src="/kado/roket.webp" alt="" />
              <i className="bunga-api" />
            </span>
            <img className="korek" src="/kado/korek.webp" alt="" />
          </div>
          <button type="button" className="tombol sulut" onClick={sulut} disabled={terbang}>
            Sulut
          </button>
        </>
      ) : (
        <div className="kembang-pesan" ref={tampilkan}>
          <Pesan {...data} />
          <p className="kembang-tip">Ketuk langitnya, masih ada sisa.</p>
        </div>
      )}
    </div>
  );
}
