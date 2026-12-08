export default defineEventHandler((event) => {
  setHeader(event, "x-app", "resux")

  return {
    ok: true,
    framework: "resux",
    mode: "resumable",
    buildId: process.env.BUILD_ID || null
  }
})
