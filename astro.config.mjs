// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "server",
  // Tidak ada login pembeli, jadi tidak butuh sesi (dan namespace KV-nya).
  session: false,
  adapter: cloudflare({ imageService: "passthrough" }),
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
