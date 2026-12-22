import { lazy, Suspense, useState, useSyncExternalStore } from "react";
import { bukaSuara, sfx, suaraStore } from "@/lib/suara";
import { GIFTS } from "./catalog";
import type { GiftData } from "./types";
import "@/styles/player.css";

const Rekam = lazy(() => import("@/rekam/Rekam"));
const SCENES = {
  capit: lazy(() => import("./capit/Capit")),
  seblak: lazy(() => import("./seblak/Seblak")),
  kaca: lazy(() => import("./kaca/Kaca")),
  gelang: lazy(() => import("./gelang/Gelang")),
  kembang: lazy(() => import("./kembang/Kembang")),
};

export default function Player({ demo = false, ...data }: GiftData & { demo?: boolean }) {
  const gift = GIFTS[data.giftId];
  const Scene = SCENES[data.giftId];
  const [putaran, setPutaran] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [hasil, setHasil] = useState<string[]>([]);
  const [rekam, setRekam] = useState(false);
  const senyap = useSyncExternalStore(suaraStore.subscribe, suaraStore.get, () => false);

  const mulai = () => {
    bukaSuara();
    sfx.koin();
    setSelesai(false);
    setPutaran((n) => n + 1);
  };

  return (
    <main className="player" data-ground={gift.ground}>
      <div className="panggung">
        {putaran === 0 ? (
          <div className="sampul">
            <h1 className="sampul-judul">
              <span>Buat</span> {data.untuk}
            </h1>
            <img src={gift.art} alt="" className="sampul-gambar" />
            <p className="sampul-dari">Ada kado dari {data.dari}. Nyalain suaranya, ya.</p>
            <button type="button" className="tombol" onClick={mulai}>
              {gift.open}
            </button>
          </div>
        ) : (
          <Suspense fallback={<p className="muat">Bentar, disiapin dulu…</p>}>
            <Scene
              key={putaran}
              {...data}
              onSelesai={(h) => {
                setHasil(h ?? []);
                setSelesai(true);
              }}
            />
          </Suspense>
        )}
      </div>

      <button
        type="button"
        className="suara"
        aria-pressed={senyap}
        aria-label={senyap ? "Nyalakan suara" : "Matikan suara"}
        onClick={suaraStore.toggle}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"
            fill="currentColor"
            strokeLinejoin="round"
          />
          {senyap ? (
            <path d="m16 9.500 5 5m0-5-5 5" />
          ) : (
            <path d="M15.500 9a4 4 0 0 1 0 6m2.500-8.500a8 8 0 0 1 0 11" />
          )}
        </svg>
      </button>

      {selesai && (
        <div className="aksi">
          {demo ? (
            <a className="tombol" href={`/bikin/${gift.id}`}>
              Bikin ini
            </a>
          ) : (
            <a
              className="tombol"
              href={`https://wa.me/?text=${encodeURIComponent(`Kadonya udah aku buka, ${data.dari}! `)}`}
            >
              Balas
            </a>
          )}
          <button
            type="button"
            className="tombol tombol-polos"
            onClick={() => {
              bukaSuara();
              setRekam(true);
            }}
          >
            Jadiin Story
          </button>
          <button
            type="button"
            className="tombol tombol-polos ulang"
            aria-label="Main lagi"
            onClick={mulai}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 3.500V7.500h4" />
            </svg>
          </button>
        </div>
      )}
      {rekam && (
        <Suspense>
          <Rekam {...data} hasil={hasil} onTutup={() => setRekam(false)} />
        </Suspense>
      )}
    </main>
  );
}
