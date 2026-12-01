import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// The hero carries one hard fact next to the booking action: whether the salon is
// open right now, always in Madrid time, and when it opens next if it is closed.
const moments = [
  ['Tuesday noon', '2026-12-01T12:00:00+01:00', 'Abierto ahora · hasta las 20:00', 'true'],
  ['Saturday afternoon', '2026-12-05T15:00:00+01:00', 'Cerrado ahora · abre el lunes a las 10:00', 'false'],
  ['Sunday', '2026-12-06T12:00:00+01:00', 'Cerrado ahora · abre mañana a las 10:00', 'false'],
  ['Monday before opening', '2026-12-07T08:00:00+01:00', 'Cerrado ahora · abre hoy a las 10:00', 'false'],
]

for (const [label, instant, expected, open] of moments) {
  test(`Hero shows the opening status on ${label}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      await page.clock.setFixedTime(new Date(instant))
      await page.goto(url)
      const status = page.locator('.hero [data-estado]')
      await status.waitFor({ state: 'visible' })
      assert.equal((await status.textContent()).replace(/\s+/g, ' ').trim(), expected)
      assert.equal(await status.getAttribute('data-abierto'), open)
      // The location block keeps its short wording from the same calculation.
      const location = page.locator('#donde [data-estado]')
      assert.equal((await location.textContent()).replace(/\s+/g, ' ').trim(),
        open === 'true' ? 'Abierto ahora' : 'Cerrado ahora')
      assert.equal(await location.isHidden(), false)
      await page.close()
    })
  })
}

test('Without JavaScript the hero never shows an empty or stale status', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })
    await page.goto(url)
    assert.equal(await page.locator('.hero [data-estado]').isVisible(), false)
    assert.equal(await page.locator('#donde [data-estado]').isVisible(), false)
    await page.close()
  })
})

test('Hero data row gives the opening hours and links Instagram instead of repeating the address', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    await page.goto(url)
    const row = page.locator('.hero .pie')
    const text = (await row.textContent()).replace(/\s+/g, ' ')
    assert.match(text, /Lunes a viernes 10:00–20:00/)
    assert.match(text, /Sábados 10:00–14:00/)
    assert.doesNotMatch(text, /Santa Mónica/, 'The claim already gives the address')
    const instagram = row.getByRole('link', { name: '@nanci.nails_nn' })
    assert.equal(await instagram.getAttribute('href'), 'https://www.instagram.com/nanci.nails_nn/')
    assert.ok((await instagram.boundingBox()).height >= 24, 'Instagram link is a usable target')
    await page.close()
  })
})

for (const [width, height] of [[360, 780], [390, 844]]) {
  test(`The whole hero photograph fits the first mobile screen at ${width}x${height}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      const photo = await page.locator('.hero .imagen > img').boundingBox()
      assert.ok(photo.y + photo.height <= height, `Photo ends at ${Math.round(photo.y + photo.height)}px`)
      await page.close()
    })
  })
}
