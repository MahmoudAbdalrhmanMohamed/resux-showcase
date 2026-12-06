export default defineResuxConfig({
  deploy: {
    target: "node"
  },
  modules: [
    "resux:security",
    "resux:performance",
  ],
  app: {
    head: {
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "stylesheet", href: "/styles.css" }
      ]
    }
  },
  runtimeConfig: {
    public: {
      appName: "Resux lazy images demo"
    }
  }
})
