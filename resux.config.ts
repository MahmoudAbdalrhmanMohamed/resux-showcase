// Placeholder origin until the store has a real domain: the sitemap and the JSON-LD need an
// absolute one, and a sitemap of relative paths is not a sitemap.
const siteUrl = "https://nun.studio"

export default defineResuxConfig({
  // App-wide: the header badge shows the stored cart count before first paint on every page.
  snapshot: [{ key: "nun-cart-count-v1", path: "count", target: "#nun-cart-count" }],
  deploy: {
    target: "auto"
  },
  css: ["/assets/css/main.css"],
  packages: {
    // The share panel's QR code is the only thing that needs this library, so it loads on the click that
    // opens the panel rather than with the page.
    lazy: ["qrcode"],
  },
  i18n: {
    defaultLocale: "en",
    fallbackLocale: "en",
    strategy: "prefix_except_default",
    locales: [
      { code: "en", name: "English", dir: "ltr" },
      { code: "ar", name: "العربية", dir: "rtl" },
    ],
    messages: {
      en: "./locales/en.json",
      ar: "./locales/ar.json",
    },
    seo: { hreflang: true },
  },
  modules: [
    "resux:security",
    // Two locales for the lab page only: the shop stays English, and the Arabic route exists so the
    // module's routing, direction and message loading are exercised for real.
    "resuxjs/i18n",
    "resux:performance",
    ["resuxjs/ui", { defaultStyles: false, animations: { enabled: true, defaultPreset: "fade-up" } }],
    // Real SVG icons from the Phosphor set, inlined during SSR so the first paint has the glyph.
    ["resuxjs/icons", { collections: ["ph"], mode: "svg", ssr: true, defaultSize: "1.05rem" }],
    // Dark and light mode for the lab page that exercises it. The shop keeps its own fixed palette, so the
    // module's variables and its no-flash script are the only things it adds to a shop response.
    ["resuxjs/theme", {
      colors: {
        light: { bg: "#f6f7f9", fg: "#1b1f23" },
        dark: { bg: "#0f1419", fg: "#e8ecef" },
      },
      themeColor: { light: "#f6f7f9", dark: "#0f1419" },
    }],
    ["resuxjs/fonts", {
      // The two families are self-hosted in public/fonts; the module owns the @font-face and the
      // zero-CLS fallback metrics that the hand-written blocks could not produce.
      autoScan: false,
      families: [
        { name: "Instrument Serif", provider: "local", src: "/fonts/instrument-serif-400.woff2", weight: 400, style: "normal", display: "swap", strategy: "preload", fallbacks: ["Georgia", "serif"] },
        { name: "Instrument Serif", provider: "local", src: "/fonts/instrument-serif-400-italic.woff2", weight: 400, style: "italic", display: "swap", strategy: "preload", fallbacks: ["Georgia", "serif"] },
        { name: "Inter Tight", provider: "local", src: "/fonts/inter-tight-var.woff2", weight: "300..600", style: "normal", display: "swap", strategy: "preload", variable: "--font-inter-tight", fallbacks: ["system-ui", "sans-serif"] }
      ]
    }],
    "resuxjs/seo",
    "resuxjs/aeo",
    "resuxjs/geo"
  ],
  seo: {
    siteUrl,
    // Transactional and per-visitor pages stay out of the index, and so does the lab.
    exclude: ["/404", "/500", "/lab/**", "/cart", "/checkout", "/account", "/order/**"],
    // The same paths, for crawlers: they are per-visitor pages, not content.
    disallow: ["/cart", "/checkout", "/account", "/order/", "/lab/"],
    // Dynamic routes have no single URL at build time; these are the real ones.
    // resux.config.ts is copied into .resux/server at build time and a relative import of a
    // project module fails there (ERR_MODULE_NOT_FOUND), so this list is written out. It has to
    // be kept in step with server/utils/catalog.ts by hand.
    routes: [
      "/shop/giza-vase",
      "/shop/zaghloul-lamp",
      "/shop/kafr-tray",
      "/shop/bahr-bowl",
      "/shop/saqqara-carafe",
      "/shop/sahra-throw",
      "/shop/aswan-candle-holder",
      "/shop/nile-cushion",
      "/shop/qasr-side-plates",
      "/shop/lotus-mirror",
      "/journal/three-kilns-one-afternoon",
      "/journal/a-room-that-holds-the-afternoon",
      "/journal/setting-a-slow-breakfast"
    ]
  },
  aeo: {
    siteUrl,
    name: "NŪN",
    description: "A small ceramics, textile and brass studio in Fustat, Cairo, making objects in batches and shipping worldwide.",
    logo: `${siteUrl}/favicon.svg`,
    pages: {
      "/": { title: "NŪN — objects made slowly in Cairo", description: "Stoneware, linen and brass from a studio in Fustat, Cairo." },
      "/shop": { title: "Shop — NŪN", description: "Every object in the studio: stoneware, lighting, linen, brass and glass." },
      "/studio": { title: "Studio — NŪN", description: "Four people, three kilns and one floor loom off Salah Salem." }
    }
  },
  geo: {
    // Left at the module default: whether the store should be indexed is the owner's call.
    aiCrawlers: "open",
    deliveryReport: true
  },
  router: {
    viewTransition: true
  },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "NŪN — objects made slowly in Cairo",
      meta: [
        {
          name: "description",
          content:
            "NŪN is a Cairo studio making stoneware, linen and brass objects in small batches. Made in Egypt, shipped worldwide."
        },
        { name: "theme-color", content: "#f4f0e8" },
        { property: "og:site_name", content: "NŪN" },
        { property: "og:type", content: "website" }
      ],
      link: [
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "preload", href: "/fonts/instrument-serif-400.woff2", as: "font", type: "font/woff2", crossorigin: "" },
        { rel: "preload", href: "/fonts/inter-tight-var.woff2", as: "font", type: "font/woff2", crossorigin: "" }
      ]
    }
  },
  runtimeConfig: {
    public: {
      appName: "NŪN",
      // The studio's contact details live here so a deploy can change them without a code change.
      contact: {
        email: "studio@nun.studio",
        phone: "+20 2 2345 6789",
        phoneHref: "tel:+20223456789"
      }
    }
  }
})
