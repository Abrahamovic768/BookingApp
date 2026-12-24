import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // forward /api calls to the Express server, so there are no CORS issues in dev
    proxy: { "/api": "http://localhost:5000" },
  },
});
