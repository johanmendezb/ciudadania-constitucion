/** @type {import('next').NextConfig} */
const nextConfig = {
  // Sitio estático (D-015): sin backend ni base de datos.
  output: "export",
  // Permite exportar a un directorio distinto para las pruebas e2e (modo preview).
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
