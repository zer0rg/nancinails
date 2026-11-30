import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// Run against the regular build: the Christmas campaign is the active default.
const christmasAlt = 'Manicura roja intensa y brillante en uñas almendradas, sobre una toalla blanca'

test('the regular build runs the Christmas campaign across public routes', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.goto(url)
    const serviceRoutes = await page.locator('#tarifas a[href^="/"]').evaluateAll(links =>
      [...new Set(links.map(link => link.getAttribute('href')))])
    for (const route of ['/', ...serviceRoutes]) {
      const response = await page.goto(url + route)
      assert.equal(response.status(), 200)
      assert.equal(await page.locator('html').getAttribute('data-tema'), 'navidad')
      assert.equal(await page.locator('.bandada, .halloween-escena, .calabaza-flotante').count(), 0)
      assert.equal(await page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor),
        'rgb(250, 246, 239)', 'Christmas keeps a light ivory page')
      assert.equal(await page.locator('iframe[data-src-consentido]').getAttribute('src'), null)
    }
    await page.close()
  })
})

test('the Christmas hero frames real work and books a Christmas manicure', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
    await page.goto(url)
    const hero = page.locator('.hero')
    const image = hero.locator('.imagen > img')
    assert.equal(await image.getAttribute('alt'), christmasAlt)
    assert.match(await image.getAttribute('src'), /\/rojo-clasico-corta\.[^/]+$/)
    assert.match(await hero.locator('.imagen .hero-campana').innerText(), /Navidad/)

    const button = hero.locator('.boton')
    const booking = new URL(await button.getAttribute('href'))
    assert.equal(booking.searchParams.get('text'),
      'Hola Nanci, me gustaría pedir cita para una manicura para Navidad.')
    assert.deepEqual(await button.evaluate(element => {
      const style = getComputedStyle(element)
      return [style.backgroundColor, style.color]
    }), ['rgb(163, 36, 47)', 'rgb(250, 246, 239)'])
    const hat = await button.evaluate(element => {
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element, '::before')
      return {
        image: style.backgroundImage,
        left: rect.left + parseFloat(style.left),
        top: rect.bottom - parseFloat(style.bottom) - parseFloat(style.height),
        buttonTop: rect.top,
        events: style.pointerEvents,
      }
    })
    assert.match(hat.image, /gorro\.svg/, 'Santa hat sits on the booking button')
    assert.ok(hat.left >= 0 && hat.top < hat.buttonTop, JSON.stringify(hat))
    assert.equal(hat.events, 'none')

    // The campaign signature: the same hat on the header logo, and no other figures.
    const logoHat = await page.locator('.cabecera .logo .nombre > span:first-child').evaluate(element => {
      const style = getComputedStyle(element, '::before')
      const rect = element.getBoundingClientRect()
      return {
        image: style.backgroundImage,
        events: style.pointerEvents,
        top: rect.top + parseFloat(style.top),
        left: rect.left + parseFloat(style.left),
      }
    })
    assert.match(logoHat.image, /gorro\.svg/)
    assert.equal(logoHat.events, 'none')
    assert.ok(logoHat.top >= 0 && logoHat.left >= 0, JSON.stringify(logoHat))
    assert.equal(await page.locator('.figuras-navidad').count(), 0, 'The hero photograph carries no figures')
    assert.equal(await page.locator('.pie-pagina .logo .nombre > span:first-child, footer .logo .nombre > span:first-child')
      .evaluateAll(elements => elements.filter(element =>
        getComputedStyle(element, '::before').backgroundImage !== 'none').length), 0,
    'Only the header logo wears the hat')
    assert.equal(await hero.locator('.titular em').evaluate(element => getComputedStyle(element).color),
      'rgb(31, 61, 47)', 'The headline accent is evergreen')
    await page.close()
  })
})

test('Christmas snow stays inside the photograph, ignores clicks and stops with reduced motion', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1024 }, reducedMotion: 'no-preference' })
    await page.goto(url)
    const snow = page.locator('.nevada')
    assert.equal(await snow.count(), 1)
    assert.equal(await snow.evaluate(element => element.closest('.hero .imagen') !== null), true)
    assert.equal(await snow.getAttribute('aria-hidden'), 'true')
    assert.equal(await snow.evaluate(element => getComputedStyle(element).pointerEvents), 'none')
    const flakes = snow.locator('.copo')
    assert.ok(await flakes.count() >= 8)
    assert.ok(await flakes.first().evaluate(element => getComputedStyle(element).animationName !== 'none'))
    // Measure both boxes in one frame, once fonts have settled the hero height.
    await page.evaluate(() => document.fonts.ready)
    const inside = await snow.evaluate((element) => {
      const area = element.getBoundingClientRect()
      const media = element.closest('.imagen').getBoundingClientRect()
      return area.left >= media.left && area.top >= media.top
        && area.right <= media.right && area.bottom <= media.bottom
    })
    assert.ok(inside, 'Snow must stay within the photograph')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await flakes.evaluateAll(elements =>
      elements.filter(element => getComputedStyle(element).animationName !== 'none').length), 0)
    await page.close()
  })
})

for (const width of [390, 1440]) {
  test(`Christmas tree and snowman sit in open space at ${width}px`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      const tree = await page.locator('#tarifas .titulo-seccion').evaluate(heading => {
        const style = getComputedStyle(heading, '::after')
        return { image: style.backgroundImage, width: parseFloat(style.width), height: parseFloat(style.height),
          lines: Math.round(heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight)) }
      })
      assert.match(tree.image, /arbol\.svg/, 'The tree ornaments the Services heading')
      assert.ok(tree.height >= 32 && tree.width > 0, JSON.stringify(tree))
      assert.equal(tree.lines, 1, 'The tree must not push the heading onto a second line')

      const snowman = await page.locator('footer.pie').evaluate(footer => {
        const style = getComputedStyle(footer, '::before')
        const box = footer.getBoundingClientRect()
        const map = document.querySelector('#donde iframe').getBoundingClientRect()
        const top = box.top - parseFloat(style.height)
        const left = box.right - parseFloat(style.right) - parseFloat(style.width)
        return { image: style.backgroundImage, events: style.pointerEvents, top, left,
          right: left + parseFloat(style.width), mapBottom: map.bottom, pageWidth: document.documentElement.clientWidth,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }
      })
      assert.match(snowman.image, /muneco\.svg/, 'The snowman stands on the footer rule')
      assert.equal(snowman.events, 'none')
      assert.ok(snowman.top >= snowman.mapBottom, `Snowman overlaps the map: ${JSON.stringify(snowman)}`)
      assert.ok(snowman.left >= 0 && snowman.right <= snowman.pageWidth, JSON.stringify(snowman))
      assert.equal(snowman.overflow, 0)
      await page.close()
    })
  })
}
