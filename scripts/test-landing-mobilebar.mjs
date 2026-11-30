import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// The fixed booking bar never doubles the hero's own button: it waits until that
// button has scrolled away, and without JavaScript it simply stays visible.
const pages = [
  ['/', '.hero .boton'],
  ['/manicura-rivas-vaciamadrid/', '.portada .boton'],
]

for (const [route, primary] of pages) {
  test(`Mobile booking bar waits for the main button to leave on ${route}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      await page.goto(url + route)
      const bar = page.locator('.barra')
      assert.ok(await page.locator(primary).isVisible())
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.barra')).visibility === 'hidden')
      assert.equal(await bar.isVisible(), false, 'The bar hides while the main button is on screen')

      const below = await page.locator(primary).evaluate(element => element.getBoundingClientRect().bottom + scrollY)
      await page.evaluate(y => scrollTo(0, y + 40), below)
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.barra')).visibility === 'visible')
      const box = await bar.boundingBox()
      assert.ok(box.y + box.height <= 845 && box.y >= 844 - box.height - 1, JSON.stringify(box))

      await page.evaluate(() => scrollTo(0, 0))
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.barra')).visibility === 'hidden')
      await page.close()
    })
  })
}

test('Without JavaScript the mobile booking bar stays visible', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })
    await page.goto(url)
    assert.equal(await page.locator('.barra').isVisible(), true)
    await page.close()
  })
})
