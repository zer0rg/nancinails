import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// Run against the regular build: the Christmas campaign is the active default.
const christmasAlt = 'Manicura navideña almendrada con purpurina roja y dorada, un copo de nieve y un lazo rojo pintados a mano, sobre ramas nevadas y luces cálidas'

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

test('the Christmas hero frames the campaign artwork and books a Christmas manicure', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
    await page.goto(url)
    const hero = page.locator('.hero')
    const image = hero.locator('.imagen > img')
    assert.equal(await image.getAttribute('alt'), christmasAlt)
    assert.match(await image.getAttribute('src'), /\/hero-navidad\.[^/]+$/)
    assert.equal(await hero.locator('.imagen .hero-campana').count(), 0, 'No caption sits on the photograph')
    const line = hero.locator('.texto .campana')
    assert.match(await line.innerText(), /Navidad/)
    // On the mobile cover the campaign line sits over the photograph in champagne.
    assert.equal(await line.evaluate(element => getComputedStyle(element).color), 'rgb(217, 191, 134)')
    assert.ok(await line.evaluate(element => {
      const box = element.getBoundingClientRect()
      const photo = element.closest('.hero').querySelector('.imagen').getBoundingClientRect()
      return box.top >= photo.top && box.bottom <= photo.bottom
    }), 'The campaign line reads on the cover')
    // All five nails stay in the mobile crop of the campaign artwork.
    assert.equal(await image.evaluate(img => getComputedStyle(img).objectPosition), '50% 35%')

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

    // Both logos carry a small stack of presents after «Nails»; the hat stays on the button only.
    const logos = await page.locator('.cabecera .logo .nombre, footer .logo .nombre').evaluateAll(names =>
      names.map(name => ({
        gifts: getComputedStyle(name, '::after').backgroundImage,
        events: getComputedStyle(name, '::after').pointerEvents,
        hat: getComputedStyle(name.firstElementChild, '::before').backgroundImage,
        right: name.getBoundingClientRect().right,
      })))
    assert.equal(logos.length, 2)
    for (const logo of logos) {
      assert.match(logo.gifts, /regalos\.svg/, JSON.stringify(logo))
      assert.equal(logo.events, 'none')
      assert.equal(logo.hat, 'none', 'The logo no longer wears the hat')
    }
    assert.equal(await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth), 0)
    // One booking style: the evergreen gallery inverts it to ivory instead of a second gold button.
    assert.deepEqual(await page.locator('#trabajos .boton').first().evaluate(element => {
      const style = getComputedStyle(element)
      return [style.backgroundColor, style.color]
    }), ['rgb(250, 246, 239)', 'rgb(31, 61, 47)'])
    // Over the mobile cover the whole headline is ivory; on paper the accent is evergreen.
    assert.equal(await hero.locator('.titular em').evaluate(element => getComputedStyle(element).color),
      'rgb(250, 246, 239)', 'The headline reads in ivory on the mobile cover')
    await page.setViewportSize({ width: 1440, height: 900 })
    assert.equal(await line.evaluate(element => getComputedStyle(element).color), 'rgb(163, 36, 47)',
      'On paper the campaign line is enamel red')
    assert.equal(await hero.locator('.titular em').evaluate(element => getComputedStyle(element).color),
      'rgb(31, 61, 47)', 'The headline accent is evergreen on desktop')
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
    // It keeps snowing: every flake falls through the whole photograph, again and again.
    assert.deepEqual(await flakes.evaluateAll(elements => [...new Set(elements.map(element =>
      getComputedStyle(element).animationIterationCount))]), ['infinite'], 'Snow keeps falling')
    // A snowfall on a phone: at any moment new flakes near the top while others
    // reach the bottom.
    await page.setViewportSize({ width: 390, height: 664 })
    const spread = await flakes.evaluateAll(elements => {
      const media = elements[0].closest('.imagen').getBoundingClientRect()
      const shown = elements.filter(element => getComputedStyle(element).display !== 'none')
      const ys = shown.map(element => (element.getBoundingClientRect().top - media.top) / media.height)
      return { count: shown.length, top: ys.filter(y => y < 0.33).length, bottom: ys.filter(y => y > 0.66).length }
    })
    // A gentle snowfall, not a blizzard: enough to keep it going, never crowding the work.
    assert.ok(spread.count >= 12 && spread.count <= 16, `Snowfall density off: ${JSON.stringify(spread)}`)
    assert.ok(spread.top >= 2 && spread.bottom >= 2, `Snow must fill the photo top to bottom: ${JSON.stringify(spread)}`)
    await page.setViewportSize({ width: 1440, height: 1024 })

    // Seek the first flake to the start and the end of its fall and measure it.
    const travel = await flakes.first().evaluate(element => {
      const fall = element.getAnimations()[0]
      const media = element.closest('.imagen').getBoundingClientRect()
      const { duration, delay } = fall.effect.getComputedTiming()
      fall.pause()
      // currentTime counts the (negative) phase delay too, so seek inside the second
      // fall, where every moment of the loop is reachable.
      const at = time => { fall.currentTime = duration + time + delay; return element.getBoundingClientRect() }
      const start = at(0).bottom - media.top
      const end = at(duration - 1).top - media.top
      fall.play()
      return { start, end, height: media.height }
    })
    assert.ok(travel.start <= 0 && travel.end >= travel.height, `Flakes must cross the whole photo: ${JSON.stringify(travel)}`)
    assert.equal(await snow.evaluate(element => getComputedStyle(element).backgroundImage), 'none', 'No veil over the work')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await flakes.evaluateAll(elements =>
      elements.filter(element => getComputedStyle(element).animationName !== 'none').length), 0)
    // Settled flakes read as snow, not dust: none is a speck, and they frame the
    // hand from the top band and the side edges instead of landing on the nails
    // (the little finger reaches the right edge in the lower half).
    for (const viewport of [{ width: 1440, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport)
      const settled = await flakes.evaluateAll(elements => {
        const media = elements[0].closest('.imagen').getBoundingClientRect()
        return elements.filter(element => getComputedStyle(element).display !== 'none').map(element => {
          const box = element.getBoundingClientRect()
          return { size: Math.round(box.width), x: +((box.left + box.width / 2 - media.left) / media.width).toFixed(3),
            y: +((box.top + box.height / 2 - media.top) / media.height).toFixed(3) }
        })
      })
      for (const flake of settled) {
        assert.ok(flake.size >= 12, `Snow speck at ${viewport.width}px: ${JSON.stringify(flake)}`)
        // The lower half carries the headline and booking on the mobile cover.
        const framing = flake.y <= 0.5 && (flake.y <= 0.16 || flake.x <= 0.1 || flake.x >= 0.9)
        assert.ok(framing, `Flake lands on the hand at ${viewport.width}px: ${JSON.stringify(flake)}`)
      }
    }
    await page.close()
  })
})

for (const [width, height] of [[390, 844], [1024, 768], [1440, 900], [1366, 768]]) {
  test(`Christmas scene and garlands sit in open space at ${width}x${height}`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      // One composed scene (snowman, tree and presents). On desktop it stands beside
      // the booking button, its feet on the button's baseline; on the mobile cover
      // it stands at the very bottom edge, in the corner, clear of the text.
      const scene = await page.evaluate(() => {
        const desktop = matchMedia('(min-width: 60rem)').matches
        const host = document.querySelector(desktop ? '.hero .acciones' : '.hero .nevada')
        const style = getComputedStyle(host, '::after')
        const others = [['.hero .texto', '::after'], [desktop ? '.hero .nevada' : '.hero .acciones', '::after']]
          .map(([selector, pseudo]) => getComputedStyle(document.querySelector(selector), pseudo))
        const box = host.getBoundingClientRect()
        const button = document.querySelector('.hero .boton').getBoundingClientRect()
        const status = document.querySelector('.hero .apertura .estado').getBoundingClientRect()
        const photo = document.querySelector('.hero .imagen').getBoundingClientRect()
        const width = parseFloat(style.width)
        const height = parseFloat(style.height)
        const left = desktop ? button.right + parseFloat(getComputedStyle(host).columnGap)
          : box.right - parseFloat(style.right) - width
        const bottom = desktop ? box.bottom : box.bottom - parseFloat(style.bottom)
        return { desktop, image: style.backgroundImage, events: style.pointerEvents, width, height,
          left, right: left + width, top: bottom - height, bottom, oneRow: box.height <= height + 1,
          buttonTop: button.top, buttonBottom: button.bottom, buttonRight: button.right,
          statusTop: status.top, statusRight: status.right,
          photoLeft: photo.left, photoBottom: photo.bottom, pageWidth: document.documentElement.clientWidth,
          other: others.some(other => other.content !== 'none' && other.display !== 'none' && other.backgroundImage.includes('escena')),
          bank: document.querySelector('.hero .pie') && getComputedStyle(document.querySelector('.hero .pie'), '::before').content }
      })
      const detail = JSON.stringify(scene)
      assert.match(scene.image, /escena\.svg/, detail)
      assert.equal(scene.other, false, 'Only one scene shows at a time')
      assert.equal(scene.bank, 'none', 'No loose snow bank')
      assert.equal(scene.events, 'none')
      assert.ok(scene.height >= 64, 'The scene reads at a glance')
      assert.ok(scene.left >= -1 && scene.right <= scene.pageWidth + 1, detail)
      if (scene.desktop) {
        assert.ok(scene.oneRow, `Scene wrapped away from the button: ${detail}`)
        assert.ok(scene.buttonBottom - scene.buttonTop <= 56, `The booking label wrapped: ${detail}`)
        assert.ok(Math.abs(scene.bottom - scene.buttonBottom) <= 1, `Scene must stand on the button's baseline: ${detail}`)
        assert.ok(scene.right <= scene.photoLeft, detail)
      } else {
        assert.ok(Math.abs(scene.bottom - scene.photoBottom) <= 1, `Scene must stand on the cover's bottom edge: ${detail}`)
        assert.ok(Math.abs(scene.right - scene.pageWidth) <= 1, `Scene must sit flush with the right edge: ${detail}`)
        const clearOf = (right, top) => scene.left >= right || scene.top >= top
        assert.ok(clearOf(scene.buttonRight, scene.buttonBottom), `Scene overlaps the button: ${detail}`)
        assert.ok(scene.left >= scene.statusRight, `Scene overlaps the opening status: ${detail}`)
      }
      const leftovers = await page.evaluate(() => [
        getComputedStyle(document.querySelector('.hero .titular > span'), '::after').backgroundImage,
        getComputedStyle(document.querySelector('#tarifas .titulo-seccion'), '::after').backgroundImage,
        getComputedStyle(document.querySelector('.hero .boton'), '::after').backgroundImage,
        getComputedStyle(document.querySelector('footer.pie'), '::before').backgroundImage,
      ])
      assert.deepEqual(leftovers, ['none', 'none', 'none', 'none'], 'The scene replaces the loose figures')

      // Garlands hang in the top padding of the open sections, never over content.
      const garlands = await page.locator('#trabajos, #donde').evaluateAll(sections =>
        sections.map(section => {
          const style = getComputedStyle(section, '::before')
          const top = section.getBoundingClientRect().top
          const content = [...section.children].find(child => getComputedStyle(child).position !== 'absolute')
          return { id: section.id, image: style.backgroundImage, events: style.pointerEvents,
            bottom: top + parseFloat(style.height), contentTop: content.getBoundingClientRect().top }
        }))
      assert.equal(garlands.length, 2)
      assert.equal(await page.locator('#tarifas').evaluate(section =>
        getComputedStyle(section, '::before').backgroundImage), 'none', 'Neighbouring sections never stack two garlands')
      for (const garland of garlands) {
        assert.match(garland.image, /guirnalda\.svg/, garland.id)
        assert.equal(garland.events, 'none')
        assert.ok(garland.bottom <= garland.contentTop, `Garland covers content: ${JSON.stringify(garland)}`)
      }
      assert.equal(await page.locator('.salon, .vida-salon').evaluateAll(sections => sections.filter(section =>
        getComputedStyle(section, '::before').backgroundImage !== 'none').length), 0,
      'Sections that open with photographs stay clear')
      await page.close()
    })
  })
}
