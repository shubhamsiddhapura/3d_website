import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// In development Next.js refuses other devices, so a phone opening http://<your-ip>:3000 would get
// the page without its JavaScript. Allow this computer's own network addresses.
const lan = Object.values(networkInterfaces()).flat().flatMap((n) => (n && !n.internal && n.family === "IPv4" ? [n.address] : []));

// `npm run build` writes a fully static site to /out. It runs on any host or CDN.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  allowedDevOrigins: [...lan, "*.ngrok-free.app", "*.trycloudflare.com"],
};
export default config;
