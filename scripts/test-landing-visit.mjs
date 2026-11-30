import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// Before consent the map slot shows the salon itself, never an empty grey panel.
for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`Visit panel shows the salon photograph before consent at ${width}px`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      const panel = page.locator('#donde .marcador')
      await panel.scrollIntoViewIfNeeded()
      const photo = panel.locator('img')
      assert.equal(await photo.count(), 1)
      assert.match(await photo.getAttribute('alt'), /salón/i)
      await page.waitForFunction(() => {
        const img = document.querySelector('#donde .marcador img')
        return img.complete && img.naturalWidth > 0
      })
      const layout = await panel.evaluate(element => {
        const box = element.getBoundingClientRect()
        const img = element.querySelector('img').getBoundingClientRect()
        return { covers: img.width >= box.width - 1 && img.height >= box.height - 1,
          text: getComputedStyle(element.querySelector('.donde-marcador')).color }
      })
      assert.ok(layout.covers, 'The photograph fills the panel')
      assert.equal(layout.text, 'rgb(250, 246, 239)', 'Address reads in ivory over the photo')
      for (const action of await panel.locator('.accion-marcador').all()) {
        assert.ok((await action.boundingBox()).height >= 44, 'Panel actions are comfortable tap targets')
      }
      // Consent behaviour is unchanged: no map loads until accepted.
      assert.equal(await page.locator('iframe[data-src-consentido]').getAttribute('src'), null)
      await page.close()
    })
  })
}
