import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// Relative base so the built app works on any GitHub Pages path
// (https://<user>.github.io/<repo>/) without configuration.
export default defineConfig({
  base: "./",
  plugins: [vue()],
});
