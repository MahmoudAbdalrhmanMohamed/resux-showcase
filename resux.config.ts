export default defineResuxConfig({
  // App-wide: the header badge shows the stored cart count before first paint on every page.
  snapshot: [{ key: "nun-cart-count-v1", path: "count", target: "#nun-cart-count" }],
  deploy: {
    target: "auto"
  },
  css: ["/assets/css/main.css"],
  modules: ["resux:security", "resux:performance", ["resuxjs/ui", { defaultStyles: false, animations: { enabled: false } }]],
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
      appName: "NŪN"
    }
  }
})
