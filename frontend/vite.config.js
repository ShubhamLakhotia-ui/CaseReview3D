import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // send /api requests to the FastAPI backend
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
