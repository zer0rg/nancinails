import assert from 'node:assert/strict'
import test from 'node:test'
import { withBrowser } from './browser-test-support.mjs'

// Closed service groups read like a menu: each row previews what it holds
// instead of an empty filled box.
for (const width of [1440, 390]) {
  test(`Closed service groups preview their services at ${width}px`, async () => {
    await withBrowser(async ({ browser, url }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
      await page.goto(url)
      const groups = await page.locator('#tarifas details').evaluateAll(details => details.map(group => {
        const names = [...group.querySelectorAll('.fila h4')].map(name => name.textContent.trim())
        const preview = group.querySelector('summary .avance')
        const style = getComputedStyle(group)
        return {
          open: group.open,
          names,
          preview: preview?.textContent.replace(/\s+/g, ' ').trim(),
          previewVisible: preview ? preview.getBoundingClientRect().height > 0 : false,
          hidden: preview?.getAttribute('aria-hidden'),
          background: style.backgroundColor,
          rule: style.borderTopStyle + ' ' + parseFloat(style.borderTopWidth),
        }
      }))
      assert.equal(groups.length, 6)
      for (const group of groups) {
        assert.equal(group.open, false)
        assert.ok(group.previewVisible, `No visible preview: ${JSON.stringify(group)}`)
        const count = group.names.length
        assert.match(group.preview, new RegExp(`^${count} servicios?\\b`), JSON.stringify(group))
        assert.ok(group.preview.includes(group.names[0]), `Preview must name the first service: ${JSON.stringify(group)}`)
        assert.equal(group.hidden, 'true', 'The preview repeats names already in the list')
        assert.equal(group.background, 'rgba(0, 0, 0, 0)', 'No filled box behind a closed group')
        assert.equal(group.rule, 'solid 1', 'A hairline separates the groups')
      }
      await page.close()
    })
  })
}
