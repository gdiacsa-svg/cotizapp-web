import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite abrir el servidor de desarrollo desde el celular en la red local.
  allowedDevOrigins: ["192.168.1.159"],
};

export default nextConfig;
