import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', headless: true })
try {
  const page = await browser.newPage({
    viewport: { width: +process.env.W || 1440, height: +process.env.H || 900 },
  })
  page.on('console', (m) => console.log(m.type(), m.text().slice(0, 2000)))
  page.on('pageerror', (e) => console.error(e))
  await page.goto(pathToFileURL('../松溪山居.html').href)
  await page.waitForFunction(() => document.body.dataset.ready)
  await page.waitForTimeout(1100)
  for (const [i, view] of process.argv.slice(2).entries()) {
    if (view !== 'default') {
      await page.locator('#' + view).click()
      await page.waitForTimeout(1780)
    }
    await page.screenshot({ path: 'qa/preview' + i + '.png', timeout: 30000 })
  }
} finally {
  await browser.close()
}
