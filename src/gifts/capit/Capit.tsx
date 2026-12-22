import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { getar, sfx } from "@/lib/suara";
import { Pesan } from "../Pesan";
import type { SceneProps } from "../types";
import "./capit.css";

const BONEKA = [
  { id: "oren", nama: "si Oren", x: 13, naik: 0 },
  { id: "hiu", nama: "Hiu", x: 32, naik: 5 },
  { id: "kapibara", nama: "Kapibara", x: 51, naik: 1 },
  { id: "tahu", nama: "Tahu Bulat", x: 70, naik: 4 },
  { id: "komodo", nama: "Komodo", x: 88, naik: 0 },
];
const BELAKANG = ["tahu", "komodo", "oren", "hiu", "kapibara"];

export default function Capit({ onSelesai, ...data }: SceneProps) {
  const kaca = useRef<HTMLDivElement | null>(null);
  const lengan = useRef<HTMLDivElement>(null);
  const [tahap, setTahap] = useState<"ayun" | "turun" | "dapat">("ayun");
  const [coba, setCoba] = useState(0);
  const [dapat, setDapat] = useState(BONEKA[2]!);

  const ayun = () => {
    const w = kaca.current!.clientWidth;
    const x = Number(gsap.getProperty(lengan.current, "x")) || w * 0.5;
    const kanan = x < w / 2;
    gsap.to(lengan.current, {
      x: kanan ? w * 0.88 : w * 0.12,
      duration: 1.5 * (Math.abs((kanan ? w * 0.88 : w * 0.12) - x) / (w * 0.76)),
      ease: "none",
      onComplete: () => {
        gsap.to(lengan.current, {
          x: kanan ? w * 0.12 : w * 0.88,
          duration: 1.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      },
    });
  };

  const pasang = useCallback((el: HTMLDivElement) => {
    kaca.current = el;
    const c = gsap.context(() => {
      gsap.set(lengan.current, { x: el.clientWidth * 0.5 });
      ayun();
    }, el);
    return () => c.revert();
  }, []);

  const turunkan = () => {
    if (tahap !== "ayun") return;
    const el = kaca.current!;
    const w = el.clientWidth;
    const x = Number(gsap.getProperty(lengan.current, "x"));
    const target = BONEKA.reduce((a, b) =>
      Math.abs((b.x / 100) * w - x) < Math.abs((a.x / 100) * w - x) ? b : a,
    );
    const boneka = el.querySelector<HTMLElement>(`[data-boneka="${target.id}"]`)!;
    const y = boneka.offsetTop - lengan.current!.offsetHeight * 0.42;
    const berhasil = coba > 0;
    setTahap("turun");
    getar(20);
    gsap.killTweensOf(lengan.current);

    const jari = el.querySelectorAll<SVGElement>(".jari");
    const tl = gsap.timeline();
    tl.to(lengan.current, { x: (target.x / 100) * w, duration: 0.25 })
      .call(() => sfx.motor(1))
      .to(lengan.current, { y, duration: 1, ease: "power1.in" })
      .call(() => (sfx.capit(), getar(30)))
      .to(jari, {
        rotation: (i) => (i ? 20 : -20),
        svgOrigin: (i: number) => (i ? "56 26" : "44 26"),
        duration: 0.22,
        ease: "power2.out",
      })
      .to({}, { duration: 0.25 })
      .call(() => sfx.motor(1.2))
      .set(boneka, { zIndex: 3 });

    if (berhasil) {
      tl.to([lengan.current, boneka], { y: `-=${y}`, duration: 1.3, ease: "power1.inOut" })
        .to(boneka, { rotation: 6, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<")
        .call(() => {
          setDapat(target);
          setTahap("dapat");
        });
    } else {
      tl.to([lengan.current, boneka], { y: `-=${y * 0.6}`, duration: 0.9, ease: "power1.out" })
        .to(boneka, { rotation: 9, duration: 0.12, yoyo: true, repeat: 3 })
        .to(jari, { rotation: 0, duration: 0.12 })
        .call(() => sfx.jatuh())
        .to(boneka, { y: 0, rotation: 0, duration: 0.7, ease: "bounce.out" })
        .call(() => (sfx.buk(), getar(40)), undefined, "<0.25")
        .to(lengan.current, { y: 0, duration: 0.5 }, "<")
        .call(() => {
          setCoba(1);
          setTahap("ayun");
          ayun();
        });
    }
  };

  const munculkan = useCallback(
    (el: HTMLDivElement) => {
      const c = gsap.context(() => {
        gsap
          .timeline({ onComplete: () => onSelesai([dapat.id]) })
          .from(".hadiah", { y: "-90vh", duration: 0.9, ease: "bounce.out" })
          .call(() => (sfx.buk(), getar([30, 40, 60])), undefined, 0.33)
          .call(() => sfx.hore(), undefined, 0.9)
          .from(
            ".label",
            { rotation: -28, y: -60, opacity: 0, duration: 1.1, ease: "elastic.out(1, .45)" },
            0.95,
          );
      }, el);
      return () => c.revert();
    },
    [dapat],
  );

  if (tahap === "dapat")
    return (
      <div className="capit-hasil" ref={munculkan}>
        <img className="hadiah" src={`/kado/${dapat.id}.webp`} alt={`Boneka ${dapat.nama}`} />
        <div className="label">
          <Pesan {...data} />
        </div>
      </div>
    );

  return (
    <div className="capit">
      <p className="papan" aria-live="polite">
        {coba ? "Yah, lepas. Sekali lagi!" : "Capit satu buat kamu"}
      </p>
      <div className="mesin">
        <div className="mesin-kaca" ref={pasang}>
          <div className="rel" />
          {[1, 2].map((baris) =>
            BELAKANG.map((_, i) => (
              <img
                key={`${baris}-${i}`}
                src={`/kado/${BELAKANG[(i + baris * 2) % 5]}.webp`}
                alt=""
                className="boneka boneka-belakang"
                data-baris={baris}
                style={{ left: `${(baris === 1 ? 3 : 10) + i * 23}%` }}
              />
            )),
          )}
          {BONEKA.map((b) => (
            <img
              key={b.id}
              data-boneka={b.id}
              src={`/kado/${b.id}.webp`}
              alt=""
              className="boneka"
              style={{ left: `${b.x}%`, bottom: `${b.naik - 4}%` }}
            />
          ))}
          <div className="lengan" ref={lengan}>
            <svg viewBox="0 0 100 92" aria-hidden="true">
              <rect x="47" y="-900" width="6" height="912" fill="#5d668f" />
              <g className="jari">
                <path d="M44 24 14 46l4 34 12 6" />
              </g>
              <g className="jari">
                <path d="m56 24 30 22-4 34-12 6" />
              </g>
              <rect x="33" y="8" width="34" height="24" rx="7" className="kepala" />
            </svg>
          </div>
          <div className="kilap" />
        </div>
        <div className="mesin-panel">
          <button
            type="button"
            className="capit-tombol"
            onClick={turunkan}
            disabled={tahap !== "ayun"}
          >
            Capit!
          </button>
          <div className="lubang" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
