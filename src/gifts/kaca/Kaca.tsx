import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { derau, sfx } from "@/lib/suara";
import { Pesan } from "../Pesan";
import type { SceneProps } from "../types";
import { pasangEmbun } from "./embun";
import "./kaca.css";

export default function Kaca({ onSelesai, ...data }: SceneProps) {
  const embun = useRef<ReturnType<typeof pasangEmbun>>(undefined);
  const [tahap, setTahap] = useState<"embun" | "usap" | "bersih">("embun");

  const pasang = useCallback((el: HTMLCanvasElement) => {
    const hentikanHujan = derau(1100, 0.09);
    embun.current = pasangEmbun(el, {
      nama: data.untuk,
      latar: "/kado/jendela.webp",
      onUsap: () => setTahap((t) => (t === "embun" ? "usap" : t)),
      onBersih: () => {
        sfx.hore();
        setTahap("bersih");
        onSelesai();
      },
    });
    return () => {
      embun.current?.lepas();
      hentikanHujan();
    };
  }, []);

  const payung = useCallback((el: HTMLImageElement) => {
    const t = gsap.from(el, { yPercent: 90, rotation: 25, duration: 0.9, ease: "back.out(1.4)" });
    return () => void t.kill();
  }, []);

  const bersih = tahap === "bersih";
  return (
    <div className="kaca">
      <div className="kaca-pesan" data-tahap={tahap} aria-hidden={!bersih}>
        <Pesan {...data} />
        {bersih && <img ref={payung} src="/kado/payung.webp" alt="" className="payung" />}
      </div>
      {/* Kanvas tetap terpasang (tembus pandang) supaya suara hujannya lanjut. */}
      <canvas ref={pasang} className="embun" data-bersih={bersih || undefined} aria-hidden="true" />
      {!bersih && (
        <div className="kaca-petunjuk">
          <p>{tahap === "embun" ? "Usap kacanya pakai jari" : "Terus, usap semuanya"}</p>
          <button type="button" onClick={() => embun.current?.bersihkan()}>
            Lap sekaligus
          </button>
        </div>
      )}
    </div>
  );
}
