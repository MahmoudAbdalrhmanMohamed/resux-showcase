import { createRequire } from 'node:module'
const require = createRequire('/home/sandbox/showcase/package.json')
const { chromium } = require('playwright-core')
const base = process.argv[2] || 'http://localhost:3000'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e)))
await p.goto(base + '/variants', { waitUntil: 'load' })
const read = async (id) => (await p.textContent('#' + id)).trim()
const listLen = async (id) => await p.$$eval('#' + id + ' > *', els => els.length)
console.log('load', JSON.stringify({ a: await read('c-a'), b: await read('c-b'), c: await read('c-c') }))
for (const k of ['ph','pi']) {
  await p.click('#' + k)
  await p.waitForTimeout(900)
  const key = k.slice(1)
  console.log(k, 'count:', await read('c-' + key), 'list nodes:', await listLen('list-' + key))
}
console.log('after all', JSON.stringify({ h: await read('c-h'), i: await read('c-i') }))
console.log('pageerrors', JSON.stringify(errs))
await b.close()
