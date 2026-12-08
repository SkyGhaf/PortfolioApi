import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Als React tijdens development /api opvraagt, stuurt Vite dat door naar de ASP.NET-API.
    proxy: {
      "/api": {
        target: "http://localhost:5201",
        changeOrigin: true
      }
    }
  }
});