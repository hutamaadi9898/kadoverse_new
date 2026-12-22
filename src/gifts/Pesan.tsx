import type { GiftData } from "./types";

/** Isi pesan: ukuran huruf mengikuti panjangnya supaya pesan pendek terasa besar dan yang panjang tetap muat. */
export function Pesan({ untuk, dari, pesan }: Pick<GiftData, "untuk" | "dari" | "pesan">) {
  const ukuran = pesan.length < 60 ? "l" : pesan.length < 140 ? "m" : "s";
  return (
    <div className="pesan" data-ukuran={ukuran}>
      <p className="pesan-untuk">Buat {untuk},</p>
      <p className="pesan-isi">{pesan}</p>
      <p className="pesan-dari">dari {dari}</p>
    </div>
  );
}
