/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer", "ffmpeg-static"],
    // Fonts and logo read from disk by the Instagram slide renderer.
    // pdfkit loads its built-in fonts with a dynamic require, which tracing misses.
    outputFileTracingIncludes: {
      "/api/studio/slide": ["./assets/**/*"],
      "/api/studio/reel-overlay": ["./assets/**/*"],
      "/api/studio/reel-hook": ["./assets/**/*"],
      "/api/studio/infographic": ["./assets/**/*"],
      // Carousel Reels are rendered on the server with ffmpeg (lib/reelRender.ts).
      "/api/studio/reel-worker": ["./assets/**/*", "./node_modules/ffmpeg-static/ffmpeg"],
      "/api/studio/reels/recording-worker": ["./node_modules/ffmpeg-static/ffmpeg"],
      "/api/process": ["./node_modules/pdfkit/js/standard-fonts/**/*", "./research/**/*.md", "./content/**/*"],
      "/api/samples": ["./node_modules/pdfkit/js/standard-fonts/**/*", "./research/**/*.md", "./content/**/*"],
      "/api/programs": ["./node_modules/pdfkit/js/standard-fonts/**/*", "./research/**/*.md", "./content/**/*"],
    },
  },
};
export default nextConfig;
