
/// <reference types="node" />

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 5173);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}

export default defineConfig({
  plugins: [react()],
  server: {
    host,
    port,
    strictPort: true
  }
});
