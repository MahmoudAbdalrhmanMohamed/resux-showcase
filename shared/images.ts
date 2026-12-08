import { useRoute } from "resuxjs"

// Generated from the studio photography set: dimensions, dominant tone, blur placeholder.
export type ImageMeta = { w: number; h: number; tone: string; lqip: string }

export const images = {
  "bowl": { w: 1122, h: 1402, tone: "#bbb1a0", lqip: "data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAADwAwCdASoQABQAPrVKoEonJCMhsAgA4BaJZQCw7CG7bCNObmWJ2igAAP7tWJ6RDw5GkmyXGg5EbQPkhrRke9M5ALSIM/hle+ycnn8eGkDN5fjpnMiGs4BeAAA=" },
  "candle": { w: 1122, h: 1402, tone: "#af9c84", lqip: "data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAADwAwCdASoQABQAPrVInkmnJCKhMAgA4BaJZQCdABj1ML3nAFhyGRwAAP7WBzWIfQ4E5r34fTBXqcOiH9YwmknMooo/9YklDL/kZkqe1FTIA9Xo7kbsJwAA" },
  "carafe": { w: 1122, h: 1402, tone: "#baaa98", lqip: "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAADwAwCdASoQABQAPrVKn0onJCKhsAgA4BaJZQCw7Bh2UX444OpTB7sAAP7uOEcLFWt3oa7Sj4+Zvs3EJYrEvpMgd8n6SXsdvI8MmDA1MYToCfBQxABRr28SN3CKAAAA" },
  "cushion": { w: 1122, h: 1402, tone: "#b9ab98", lqip: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAAAQBACdASoQABQAPrVIn0mnJCKhMAgA4BaJZQC7AB4XGIe+6vE0BcK7gAD+7eZm9OvGqAQZCYGe5FT390ZSMCIC8c5P0nZUffKD/u9hrBEFS8DbM9qV1Q0VEwAAAA==" },
  "editorial-a": { w: 1536, h: 1024, tone: "#684f3a", lqip: "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADwAwCdASoUAA0APrVInkmnJCKhMAgA4BaJQBOgA9gjOD0EpXvn0M0AAP7uKnP9zgU2kOChCUTqIOUgnEkSfDOzj3TjtvkciH0+HpFGI3OvK1w1aeP3rPtdyhBhEJjc1054Tl0rSWLVUOIsAN5M2C2liX4VFw3nCrZQfaNRRN4dHBBB3ICPAAAA" },
  "editorial-b": { w: 1122, h: 1402, tone: "#755a40", lqip: "data:image/webp;base64,UklGRqYAAABXRUJQVlA4IJoAAACwBACdASoQABQAPrVInkmnJCKhMAgA4BaJYgCdMoRwBZAAgY9J6rVRLExBDKAAAP7vZgyqOq77q0j1YNs1gug5+RXxjMcvGjhjrtkUrbWXEJDbiuXz2RemhFTosCDnBuVLFVpZA3IT3oGtF29JZkbN2AA9xmvHRVAmhW8irJol4uUi+/X9AFK26tdgnzIgOWPlAPhul+ygAAAA" },
  "hero": { w: 1536, h: 1024, tone: "#a48d6f", lqip: "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAABwAwCdASoUAA0APrVKnkmnJCKhMAgA4BaJYwC7ABJFPwhEUaAA9wGTxqdqoYej7qHbjxTIX2XI2rw9YHVyl4cF9yM93xiw3bdC1ElTZs5vS1cfppPDoZseWJhv1odlF6jF/GP2CroAAA==" },
  "lamp": { w: 1122, h: 1402, tone: "#baa996", lqip: "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAADQAwCdASoQABQAPrVMnkonJCKhsAgA4BaJYwCdMoACm/+oTS0+yHAA/vAy/EF3amlUSLs1Xb2WyFfC6lUOYG4PNNwLby/I2rF+H3yNFpF92Sp1FQQM902gcvoaGkAA" },
  "mirror": { w: 1122, h: 1402, tone: "#c4b6a2", lqip: "data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAAAwBACdASoQABQAPrVIn0onJCKhsAgA4BaJYwC06B6O5pHmUfCeRES5NAAA/vI4j1rIIpRpTF+nnb+x4fpQcHxviBb7qZMKqJSFLSIeBxi1B1UY0Y5f7eBRKBigXg3CAAA=" },
  "plates": { w: 1122, h: 1402, tone: "#bfb2a1", lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADQAwCdASoQABQAPrVKn0onJCKhsAgA4BaJZQCsABuh8gPsJqv5jgAA/uqWx2q3aHD65vMbE+Q2WTc8Zjq4pXyCMNBUxTMpS8wkChbL9jESIVBwWjsAAA==" },
  "throw": { w: 1122, h: 1402, tone: "#b6a895", lqip: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAwCdASoQABQAPrVWoUsnJSMhsAgA4BaJYwCo9B4ZilSX9ftm1AAA/usT06n4Xm12JOURK2EZh/yfpFIZEa8DkgHiYGfdO3xt/uI0sJSmbDcgAAA=" },
  "tray": { w: 1122, h: 1402, tone: "#b2a08a", lqip: "data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAAAQBACdASoQABQAPrVKoUqnJCMhsAgA4BaJQBOmUA3QAVyktKBysrrQEAD+6xMQP1RgcrQW3BwAzE/fdDCF1FzSY4gdpzt7g/vGYYrCh8z2t6DvkAOIZcUJgvX6v82fBi9LiQAA" },
  "vase": { w: 1122, h: 1402, tone: "#b5a590", lqip: "data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAAAQBACdASoQABQAPrVInkmnJCKhMAgA4BaJYwCdMoACa45cQqGzSvAmAAD+7c4CUi43paA0bEQipIZhCGvOpb5JPHcpZKjXt6MFiHbau9zEFQKPXfmPRghEYPci8yYErsB+AA==" },
} as const satisfies Record<string, ImageMeta>

export type ImageKey = keyof typeof images

/**
 * Images are served by the Resux server handler /api/media/<key> by default, so every
 * image on a page is a real API request the framework has to answer. Append
 * ?media=static to any page to fall back to the plain files under /images.
 */
export function imageSrc(key: ImageKey): string {
  return mediaMode() === "api" ? `/api/media/${key}` : `/images/${key}.webp`
}

function mediaMode(): "api" | "static" {
  try {
    const route = useRoute()
    const q = String((route.query as Record<string, unknown>).media || "")
    if (q === "static" || q === "api") return q
  } catch {
    // outside a component context: use the default path
  }
  if (process.env.NUN_MEDIA === "api") return "api"
  return "static"
}
