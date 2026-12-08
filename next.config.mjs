// For GitHub Pages: STATIC_EXPORT=1 builds plain files into out/, served from /<repo-name>/
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import("next").NextConfig} */
export default {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_STATIC_EXPORT: process.env.STATIC_EXPORT ? "1" : "" },
  ...(process.env.STATIC_EXPORT ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
  ...(base ? { basePath: base } : {}),
};
