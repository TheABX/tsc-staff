/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    // Fonts and logo read from disk by the Instagram slide renderer.
    // pdfkit loads its built-in fonts with a dynamic require, which tracing misses.
    outputFileTracingIncludes: {
      "/api/studio/slide": ["./assets/**/*"],
      "/api/studio/reel-overlay": ["./assets/**/*"],
      "/api/studio/infographic": ["./assets/**/*"],
      "/api/process": ["./node_modules/pdfkit/js/standard-fonts/**/*"],
      "/api/samples": ["./node_modules/pdfkit/js/standard-fonts/**/*"],
      "/api/programs": ["./node_modules/pdfkit/js/standard-fonts/**/*"],
    },
  },
};
export default nextConfig;
