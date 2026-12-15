/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    // Fonts and logo read from disk by the Instagram slide renderer.
    outputFileTracingIncludes: { "/api/studio/slide": ["./assets/**/*"] },
  },
};
export default nextConfig;
