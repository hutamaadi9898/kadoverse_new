export const GIFT_IDS = ["capit", "seblak", "kaca", "gelang", "kembang"] as const;
export type GiftId = (typeof GIFT_IDS)[number];

export interface GiftDef {
  id: GiftId;
  name: string;
  /** Apa yang dilakukan penerima, satu kalimat. */
  does: string;
  /** Warna dasar panggung: token palet Kadoverse. */
  ground: "cherry" | "butter" | "sky" | "blush" | "ink";
  /** Gambar utama di sampul & katalog. */
  art: string;
  /** Ajakan di tombol sampul. */
  open: string;
  /** Contoh pesan: tinggal diketuk, boleh diedit. */
  presets: { label: string; text: string }[];
}

export const GIFTS: Record<GiftId, GiftDef> = {
  capit: {
    id: "capit",
    name: "Capit Boneka",
    does: "Dia main mesin capit. Boneka yang kecapit bawa pesan dari kamu.",
    ground: "cherry",
    art: "/kado/kapibara.webp",
    open: "Masukin koin",
    presets: [
      {
        label: "Buat pacar",
        text: "Di mesin capit asli aku selalu gagal. Untung pas nyari kamu, sekali coba langsung dapet. Makasih ya udah nggak lepas.",
      },
      {
        label: "Ultah",
        text: "Selamat ulang tahun! Boneka ini nggak bisa dipeluk, jadi nanti pas ketemu aku gantiin. Traktirannya jangan lupa.",
      },
      {
        label: "Semangat",
        text: "Capitnya aja bisa lepas dulu sebelum dapet. Kamu juga nggak apa-apa kalau hari ini belum berhasil. Coba lagi besok, aku temenin.",
      },
    ],
  },
  seblak: {
    id: "seblak",
    name: "Racik Seblak",
    does: "Dia pilih topping, aduk wajannya, dan pesanmu ikut tersaji.",
    ground: "butter",
    art: "/kado/mangkuk.webp",
    open: "Nyalain kompor",
    presets: [
      {
        label: "Buat bestie",
        text: "Makasih udah selalu jawab 'gas' tiap aku ajak seblak jam 10 malam. Level pedasnya boleh turun, level temenannya jangan.",
      },
      {
        label: "Ngajak ketemu",
        text: "Ini versi digitalnya. Versi aslinya aku yang bayar, kamu tinggal pilih hari. Sabtu ini kosong nggak?",
      },
      {
        label: "Ultah",
        text: "Selamat ulang tahun! Semoga umur barunya kayak seblak: rame isinya, bikin melek, dan selalu ada yang nemenin makan.",
      },
    ],
  },
  kaca: {
    id: "kaca",
    name: "Kaca Berembun",
    does: "Dia mengusap kaca yang berembun sampai pesanmu kelihatan.",
    ground: "sky",
    art: "/kado/payung.webp",
    open: "Duduk dekat jendela",
    presets: [
      {
        label: "Kangen",
        text: "Di sini lagi hujan, dan tiap hujan aku keinget kita neduh di depan minimarket sampai sejam. Kapan neduh bareng lagi?",
      },
      {
        label: "Minta maaf",
        text: "Maaf ya kemarin aku ngomongnya kelewatan. Aku nggak mau kita diem-dieman lama. Kalau udah siap ngobrol, aku ada.",
      },
      {
        label: "Nemenin",
        text: "Kalau harimu lagi berat, nggak usah buru-buru cerah. Neduh dulu aja. Aku duduk di sebelah.",
      },
    ],
  },
  gelang: {
    id: "gelang",
    name: "Gelang Manik",
    does: "Dia meronce manik huruf jadi gelang bertuliskan namanya.",
    ground: "blush",
    art: "/kado/hati.webp",
    open: "Buka kotak manik",
    presets: [
      {
        label: "Buat sahabat",
        text: "Gelang aslinya mungkin putus, tapi kita udah lewat drama yang lebih parah dari itu. Makasih masih di sini.",
      },
      {
        label: "Buat pacar",
        text: "Aku bikin yang ada namamu, soalnya nama itu yang paling sering aku ketik tiap hari.",
      },
      {
        label: "Buat kakak/adik",
        text: "Kita sering rebutan charger, tapi kalau ada yang gangguin kamu, aku yang maju duluan. Dipakai ya gelangnya.",
      },
    ],
  },
  kembang: {
    id: "kembang",
    name: "Kembang Api",
    does: "Dia menyulut roketnya, lalu namanya meledak di langit malam.",
    ground: "ink",
    art: "/kado/roket.webp",
    open: "Naik ke atap",
    presets: [
      {
        label: "Tahun baru",
        text: "Selamat tahun baru! Tahun ini banyak yang nggak sesuai rencana, tapi kenal kamu tetap jadi bagian yang paling aku syukuri.",
      },
      {
        label: "Ultah",
        text: "Selamat ulang tahun! Harusnya satu kampung ikut nyalain kembang api buat kamu. Sementara ini dari aku dulu.",
      },
      {
        label: "Lulus",
        text: "KAMU LULUS! Semua begadang dan revisi itu akhirnya kebayar. Malam ini langitnya punya kamu.",
      },
    ],
  },
};

export const GIFT_LIST = GIFT_IDS.map((id) => GIFTS[id]);
export const isGiftId = (v: unknown): v is GiftId => GIFT_IDS.includes(v as GiftId);
