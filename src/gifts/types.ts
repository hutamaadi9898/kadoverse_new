import type { GiftId } from "./catalog";

export interface GiftData {
  giftId: GiftId;
  untuk: string;
  dari: string;
  pesan: string;
}
export interface SceneProps extends GiftData {
  /** Dipanggil saat pesan sudah tampil penuh. */
  onSelesai: () => void;
}
