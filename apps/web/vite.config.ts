import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: Number(process.env.PORT_FRONTEND) || 5173,
    proxy: {
      "/api": {
        // 127.0.0.1 evita fallos en Windows cuando localhost resuelve a ::1 y el backend solo escucha IPv4
        target: process.env.VITE_API_URL?.trim() || "http://127.0.0.1:4000",
        changeOrigin: true,
      },
    },
  },
});
