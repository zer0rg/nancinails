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

// On a phone the hero is a magazine cover: the photograph fills exactly the
// visible first screen (browser bars included) and the headline, the booking
// action and the status sit over its lower edge.
for (const [width, height] of [[360, 640], [375, 620], [390, 664], [390, 844]]) {
  test(`The mobile hero is a full-bleed cover at ${width}x${height}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => document.querySelector('.hero .imagen > img').naturalWidth > 0)
      const cover = await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect()
        const photo = box('.hero .imagen')
        const inside = inner => inner.left >= photo.left - 1 && inner.right <= photo.right + 1
          && inner.top >= photo.top - 1 && inner.bottom <= photo.bottom + 1
        return {
          header: Math.round(box('.cabecera').bottom),
          photo: { top: Math.round(photo.top), bottom: Math.round(photo.bottom), left: photo.left, right: photo.right },
          pageWidth: document.documentElement.clientWidth,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          headlineOver: inside(box('.hero .titular')),
          buttonOver: inside(box('.hero .boton')),
          buttonBottom: box('.hero .boton').bottom,
          headlineColor: getComputedStyle(document.querySelector('.hero .titular')).color,
          headlineSize: parseFloat(getComputedStyle(document.querySelector('.hero .titular')).fontSize),
          // The whole hand: the photo keeps its own proportions at full width, so
          // nothing is cut from its sides (only a dark plate may follow below).
          img: (() => {
            const img = document.querySelector('.hero .imagen > img')
            const box = img.getBoundingClientRect()
            return { width: box.width, ratio: box.height / box.width, natural: img.naturalHeight / img.naturalWidth,
              fit: getComputedStyle(img).objectFit }
          })(),
        }
      })
      const detail = JSON.stringify(cover)
      assert.ok(Math.abs(cover.photo.top - cover.header) <= 1, `Photo starts under the header: ${detail}`)
      assert.ok(Math.abs(cover.photo.bottom - height) <= 1, `Photo fills the first screen exactly: ${detail}`)
      assert.ok(cover.photo.left <= 0 && cover.photo.right >= cover.pageWidth, `Photo bleeds edge to edge: ${detail}`)
      assert.equal(cover.overflow, false, 'No horizontal scroll')
      assert.ok(cover.headlineOver && cover.buttonOver, `Headline and booking sit on the cover: ${detail}`)
      assert.ok(cover.buttonBottom <= height, `Booking button is on the first screen: ${detail}`)
      assert.equal(cover.headlineColor, 'rgb(250, 246, 239)', 'Ivory headline over the photograph')
      assert.ok(Math.abs(cover.img.width - width) <= 1, `Photo spans the full width: ${detail}`)
      assert.ok(Math.abs(cover.img.ratio - cover.img.natural) <= 0.01, `The hand is cut at the sides: ${detail}`)
      if (width >= 390) assert.ok(cover.headlineSize >= 42, `The headline reads at cover size: ${detail}`)
      await page.close()
    })
  })
}

// On desktop the one photograph stands upright on the right at its natural size
// and full height, so the hand is never blown up, and the text column beside it
// spans the whole height: campaign line and a large headline at the top, the
// booking action in the middle, the facts at the foot. Nothing floats in a void.
for (const [width, height] of [[1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  test(`The desktop hero pairs one upright photo with a full-height text column at ${width}x${height}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      const desk = await page.evaluate(() => {
        const hero = document.querySelector('.hero')
        const rect = selector => hero.querySelector(selector).getBoundingClientRect()
        const box = hero.getBoundingClientRect()
        const photo = rect('.imagen')
        const parts = ['.campana', '.titular', '.claim', '.acciones', '.apertura', '.pie']
          .filter(selector => hero.querySelector(selector)).map(rect)
        return {
          pageWidth: document.documentElement.clientWidth,
          hero: { top: box.top, bottom: box.bottom, height: box.height },
          photo: { left: photo.left, right: photo.right, top: photo.top, bottom: photo.bottom, width: photo.width },
          photos: hero.querySelectorAll('img').length,
          backdrop: getComputedStyle(hero, '::before').content,
          // Desktop sits on the page's own paper, like every other section.
          paper: getComputedStyle(hero).backgroundColor,
          page: getComputedStyle(document.body).backgroundColor,
          ink: getComputedStyle(document.body).color,
          screenBottom: innerHeight,
          headline: getComputedStyle(hero.querySelector('.titular')).color,
          textRight: Math.max(...parts.map(part => part.right)),
          textTop: Math.min(...parts.map(part => part.top)),
          textBottom: Math.max(...parts.map(part => part.bottom)),
          headlineWidth: rect('.titular > em').width,
          column: photo.left - rect('.titular').left,
        }
      })
      const detail = JSON.stringify(desk)
      assert.equal(desk.photos, 1, 'One photograph only')
      assert.equal(desk.backdrop, 'none', 'No blurred backdrop')
      assert.ok(Math.abs(desk.photo.right - desk.pageWidth) <= 1, `Photo bleeds to the right edge: ${detail}`)
      assert.ok(Math.abs(desk.photo.top - desk.hero.top) <= 1 && Math.abs(desk.photo.bottom - desk.hero.bottom) <= 1,
        `Photo runs the full hero height: ${detail}`)
      assert.ok(desk.photo.width <= desk.hero.height * 0.8 + 1 && desk.photo.width <= desk.pageWidth * 0.5,
        `Photo stands upright at natural size, the hand never blown up: ${detail}`)
      assert.ok(desk.hero.bottom <= desk.screenBottom + 1, `The hero fits the first screen: ${detail}`)
      assert.ok(desk.paper === desk.page || desk.paper === 'rgba(0, 0, 0, 0)', `Hero sits on the page paper: ${detail}`)
      assert.equal(desk.headline, desk.ink, 'Headline in the page ink')
      assert.ok(desk.textRight <= desk.photo.left, `The text column stays beside the photo: ${detail}`)
      assert.ok(desk.textBottom - desk.textTop >= desk.hero.height * 0.7, `The text column spans its side: ${detail}`)
      assert.ok(desk.headlineWidth >= desk.column * 0.7, `The headline fills its column: ${detail}`)
      await page.close()
    })
  })
}
