// Usage: node scripts/screenshot.mjs <url> <out.png> [overlayOpacity]
import puppeteer from 'puppeteer-core'

const [url = 'http://localhost:4173/', out = 'screenshots/hero.png', overlay] = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(String(e)))
await page.setViewport({ width: 1690, height: 931 })
await page.goto(url, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 6000))
await page.evaluate((o) => {
  const bar = document.querySelector('[data-ui="bar"]')
  if (bar) bar.style.display = 'none'
  if (o) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'o' }))
}, overlay)
if (overlay) await new Promise((r) => setTimeout(r, 800))
await page.screenshot({ path: out })
console.log(errors.length ? 'Console errors:\n' + errors.join('\n') : 'No console errors')
await browser.close()
