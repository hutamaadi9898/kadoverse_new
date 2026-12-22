/** Semua suara disintesis di browser: tidak ada berkas audio yang diunduh. */
let ctx: AudioContext | undefined;
/** Semua suara masuk ke sini; tombol senyap hanya memutus yang ke speaker, bukan yang ke rekaman. */
let master: GainNode | undefined;
let speaker: GainNode | undefined;
let noise: AudioBuffer | undefined;
let senyap = false;
const listeners = new Set<() => void>();

/** Panggil dari dalam ketukan pertama supaya browser mengizinkan audio. */
export function bukaSuara() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.7;
    speaker = ctx.createGain();
    speaker.gain.value = senyap ? 0 : 1;
    master.connect(speaker).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  void ctx.resume();
}

export const suaraStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
  get: () => senyap,
  toggle() {
    senyap = !senyap;
    if (speaker) speaker.gain.value = senyap ? 0 : 1;
    listeners.forEach((fn) => fn());
  },
};

/** Jalur suara untuk MediaRecorder. */
export function jalurRekam() {
  if (!ctx || !master) return undefined;
  const m = master;
  const tujuan = ctx.createMediaStreamDestination();
  m.connect(tujuan);
  return { trek: tujuan.stream.getAudioTracks(), lepas: () => m.disconnect(tujuan) };
}

function nada(
  freq: number,
  dur: number,
  o: { type?: OscillatorType; to?: number; vol?: number; at?: number } = {},
) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + (o.at ?? 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(o.vol ?? 0.25, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur);
}

function desis(
  dur: number,
  o: { freq: number; to?: number; q?: number; vol?: number; type?: BiquadFilterType },
) {
  if (!ctx || !master || !noise) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = o.type ?? "bandpass";
  f.Q.value = o.q ?? 0.8;
  f.frequency.setValueAtTime(o.freq, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(o.vol ?? 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur);
}

/** Derau panjang (hujan, sumbu). Mengembalikan fungsi untuk menghentikannya. */
export function derau(freq: number, vol: number, type: BiquadFilterType = "lowpass") {
  if (!ctx || !master || !noise) return () => {};
  const c = ctx;
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + 0.4);
  src.connect(f).connect(g).connect(master);
  src.start();
  return () => {
    g.gain.setTargetAtTime(0.0001, c.currentTime, 0.2);
    src.stop(c.currentTime + 1);
  };
}

export const sfx = {
  klik: () => nada(520, 0.07, { type: "triangle", vol: 0.2 }),
  salah: () => nada(190, 0.16, { type: "square", to: 130, vol: 0.07 }),
  koin: () => (
    nada(988, 0.08, { type: "square", vol: 0.08 }),
    nada(1319, 0.35, { type: "square", vol: 0.08, at: 0.08 })
  ),
  motor: (dur: number) => nada(92, dur, { type: "sawtooth", to: 118, vol: 0.05 }),
  capit: () => (
    nada(260, 0.09, { type: "square", vol: 0.09 }),
    desis(0.08, { freq: 2600, vol: 0.25 })
  ),
  jatuh: () => nada(420, 0.35, { to: 90, vol: 0.25 }),
  buk: () => (nada(130, 0.2, { to: 55, vol: 0.5 }), desis(0.12, { freq: 500, vol: 0.2 })),
  plung: () => (
    nada(300, 0.16, { to: 780, vol: 0.22 }),
    desis(0.35, { freq: 3200, to: 1400, vol: 0.12 })
  ),
  aduk: () => desis(0.22, { freq: 900, to: 1700, vol: 0.07 }),
  manik: (i: number) =>
    nada([523, 587, 659, 784, 880, 1047, 1175, 1319][i % 8]!, 0.3, { type: "triangle", vol: 0.22 }),
  usap: () => desis(0.12, { freq: 1500, to: 2300, q: 3, vol: 0.05 }),
  luncur: () => (
    desis(1.1, { freq: 700, to: 4200, q: 2, vol: 0.22 }),
    nada(500, 1.1, { to: 2100, vol: 0.05 })
  ),
  ledak: () => (
    nada(95, 0.7, { to: 32, vol: 0.6 }),
    desis(1, { freq: 1200, to: 180, type: "lowpass", vol: 0.55 })
  ),
  hore: () =>
    [523, 659, 784, 1047].forEach((f, i) =>
      nada(f, 0.5, { type: "triangle", vol: 0.18, at: i * 0.09 }),
    ),
};

export const getar = (pola: number | number[]) => {
  if (!senyap) navigator.vibrate?.(pola);
};
export const tenang = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
