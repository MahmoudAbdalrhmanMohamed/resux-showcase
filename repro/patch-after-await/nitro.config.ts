export default {
  alias: {
    "@": process.cwd(),
    "~": process.cwd()
  }, compatibilityDate: "2026-05-02", ignore: ["./plugins/**", "./modules/**", "./middleware/**", "api/**", "routes/**"], scanDirs: [".resux-nitro", "server"], publicAssets: [
    {
      dir: ".resux/public",
      baseURL: "/",
      fallthrough: true
    },{ dir: "public", baseURL: "/" }, { dir: ".resux/client", baseURL: "/__resux", fallthrough: true }], serverAssets: [{ baseName: "resux", dir: ".resux/server" }], handlers: [{ route: "/**", handler: "./.resux-nitro/handler.ts" }] };
