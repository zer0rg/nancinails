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

// On desktop the mobile cover is carried over whole: the photograph stands
// upright and full height in the centre of a dark plate, the headline, the
// booking action and the status are centred over its lower edge, and the
// address and hours sit quietly on the plate at either side.
for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
  test(`The desktop hero is a centred cover at ${width}x${height}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => document.querySelector('.hero .imagen > img').naturalWidth > 0)
      const desk = await page.evaluate(() => {
        const hero = document.querySelector('.hero')
        const rect = selector => hero.querySelector(selector).getBoundingClientRect()
        const photo = rect('.imagen')
        const box = hero.getBoundingClientRect()
        const img = hero.querySelector('.imagen > img')
        const imgBox = img.getBoundingClientRect()
        const centre = r => (r.left + r.right) / 2
        const [r, g, b] = getComputedStyle(hero).backgroundColor.match(/[\d.]+/g).map(Number)
        const button = rect('.boton')
        return {
          plate: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255,
          headline: getComputedStyle(hero.querySelector('.titular')).color,
          pageCentre: document.documentElement.clientWidth / 2,
          photo: { top: photo.top, bottom: photo.bottom, left: photo.left, right: photo.right, centre: centre(photo) },
          hero: { top: box.top, bottom: box.bottom },
          screenBottom: innerHeight,
          upright: photo.height > photo.width,
          uncropped: Math.abs(imgBox.height / imgBox.width - img.naturalHeight / img.naturalWidth) <= 0.01
            && Math.abs(imgBox.width - photo.width) <= 1,
          headlineCentre: centre(rect('.titular > em')),
          buttonCentre: centre(button),
          buttonOver: button.left >= photo.left && button.right <= photo.right && button.bottom <= photo.bottom,
          claim: rect('.claim').right <= photo.left,
          data: rect('.pie').left >= photo.right,
          // The sides are the same photograph, blurred and darkened, never flat black.
          backdrop: (() => {
            const style = getComputedStyle(hero, '::before')
            return { image: style.backgroundImage, filter: style.filter }
          })(),
          // Address and hours close the cover at its foot, not floating mid-height.
          feet: [rect('.claim').bottom, rect('.pie').bottom].map(bottom => box.bottom - bottom),
        }
      })
      const detail = JSON.stringify(desk)
      assert.ok(desk.plate < 0.1, `Dark plate around the cover: ${detail}`)
      assert.equal(desk.headline, 'rgb(250, 246, 239)', 'Ivory headline on the cover')
      assert.ok(Math.abs(desk.photo.centre - desk.pageCentre) <= 1, `Photo stands in the centre: ${detail}`)
      assert.ok(desk.upright, `Photo stands upright like the mobile cover: ${detail}`)
      assert.ok(Math.abs(desk.photo.top - desk.hero.top) <= 1 && Math.abs(desk.photo.bottom - desk.hero.bottom) <= 1,
        `Photo runs the full hero height: ${detail}`)
      assert.ok(desk.hero.bottom <= desk.screenBottom + 1, `The whole cover fits the first screen: ${detail}`)
      assert.ok(desk.uncropped, `The hand is never cut at the sides: ${detail}`)
      assert.ok(Math.abs(desk.headlineCentre - desk.pageCentre) <= 2, `Headline is centred: ${detail}`)
      assert.ok(Math.abs(desk.buttonCentre - desk.pageCentre) <= 2 && desk.buttonOver, `Booking is centred on the cover: ${detail}`)
      assert.ok(desk.claim && desk.data, `Address and hours sit on the plate beside the cover: ${detail}`)
      assert.match(desk.backdrop.image, /url\(/, `Sides show the photograph: ${detail}`)
      assert.match(desk.backdrop.filter, /blur/, `Side photograph is blurred: ${detail}`)
      assert.ok(desk.feet.every(gap => gap >= 0 && gap <= 80), `Address and hours sit at the cover's foot: ${detail}`)
      await page.close()
    })
  })
}
