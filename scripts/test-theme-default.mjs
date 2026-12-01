import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// Run against a SITE_THEME=default build: the regular build carries the active campaign.
test('the default theme removes every seasonal decoration across public routes', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.goto(url)
    const serviceRoutes = await page.locator('#tarifas a[href^="/"]').evaluateAll(links =>
      [...new Set(links.map(link => link.getAttribute('href')))])
    for (const route of ['/', ...serviceRoutes]) {
      const response = await page.goto(url + route)
      assert.equal(response.status(), 200)
      assert.equal(await page.locator('html').getAttribute('data-tema'), 'default')
      assert.equal(await page.locator('.bandada, .halloween-escena, .nevada, .hero-campana, .hero-calabaza, .hero-arana, .calabaza-flotante').count(), 0)
      assert.equal(await page.locator('iframe[data-src-consentido]').getAttribute('src'), null)
      assert.equal(await page.locator('footer.pie').evaluate(footer =>
        getComputedStyle(footer, '::before').backgroundImage), 'none')
      assert.equal(await page.locator('.logo .nombre').evaluateAll(names => names.filter(name =>
        getComputedStyle(name, '::after').backgroundImage !== 'none').length), 0)
      assert.equal(await page.locator('main > .seccion').evaluateAll(sections => sections.filter(section =>
        getComputedStyle(section, '::before').backgroundImage !== 'none').length), 0)
      if (route === '/') {
        const hero = page.locator('.hero')
        assert.match(await hero.locator('.imagen > img').getAttribute('src'), /\/hero\.[^/]+$/)
        assert.equal(await hero.locator('.boton').evaluate(button => getComputedStyle(button, '::before').backgroundImage), 'none')
        assert.equal(await hero.locator('.boton').evaluate(button => getComputedStyle(button, '::after').backgroundImage), 'none')
        const booking = new URL(await hero.locator('.boton').getAttribute('href'))
        assert.equal(booking.searchParams.get('text'), 'Hola Nanci, me gustaría pedir cita.')
      }
    }
    await page.close()
  })
})

test('the regular hero inverts its button only on the dark mobile cover', async () => {
  await withBrowser(async ({ browser, url }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' })
    await page.goto(url)
    const button = page.locator('.hero .boton')
    assert.equal(await button.evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(250, 246, 239)',
      'Ivory button over the dark cover')
    // On desktop the hero sits on the white page, so the regular black button returns.
    await page.setViewportSize({ width: 1440, height: 900 })
    // The button eases between colours, so wait for it to settle.
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.hero .boton')).backgroundColor
      === getComputedStyle(document.body).color, null, { timeout: 3000 })
    await page.close()
  })
})
