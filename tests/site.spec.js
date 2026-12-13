import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const viewports = [[320, 568], [375, 812], [390, 844], [430, 932], [768, 1024],
  [1024, 768], [1440, 900], [1920, 1080], [1440, 650], [844, 390]]

test.beforeEach(async ({ page }) => {
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.errors = errors
})
test.afterEach(async ({ page }) => { expect(page.errors).toEqual([]) })

for (const [width, height] of viewports) {
  test('Layout e navegação ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({width, height})
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('.pause')).toHaveAccessibleName(/Iniciar/)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await page.locator('h1,.actions,.rating,.bar,.service,.section-head,.foot,.caption').evaluateAll(
      elements => elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1)
        .map(el => el.className)
    )).toEqual([])
    for (const id of ['servicos','projetos','sobre','contato','inicio']) {
      if (width <= 850) await page.locator('.menu').click()
      await page.locator('nav a[href="#' + id + '"]').click()
      await expect(page.locator('#' + id)).toBeInViewport()
      await expect(page.locator('nav a[aria-current]')).toHaveAttribute('href', '#' + id)
      expect(await page.locator('#' + id).evaluate(el => el.getBoundingClientRect().top + 1 >= document.querySelector('header').offsetHeight)).toBe(true)
    }
    expect(await page.evaluate(() => scrollY)).toBeLessThan(2)
  })
}

test('Pausa manual, visibilidade, movimento reduzido e encaixe', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/')
  const position = () => page.locator('.drift-wall__track').first().evaluate(el => el.style.transform)
  const stopped = async () => {
    const p = await position()
    await page.waitForTimeout(260)
    expect(await position()).toEqual(p)
  }
  const playing = async () => {
    const p = await position()
    await expect.poll(position).not.toEqual(p)
  }
  await playing()
  await page.locator('.pause').click()
  await stopped()
  await page.locator('.pause').click()
  await playing()
  await page.locator('.secondary').click()
  await expect(page.locator('nav a[aria-current]')).toHaveAttribute('href','#projetos')
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#projetos').getBoundingClientRect().top - document.querySelector('header').offsetHeight))).toBeLessThan(2)
  await stopped()
  await page.keyboard.press('Home')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2)
  await playing()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('.pause')).toHaveAccessibleName(/Iniciar/)
  await stopped()
  await page.locator('.wall').click({ position: { x: 500, y: 360 } })
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('Serviços, orçamento, telefone, mapa e redes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' })
  await page.goto('/#servicos')
  await expect(page.locator('#servicos h2')).toBeInViewport()
  const buttons = page.locator('.service button')
  await expect(buttons).toHaveCount(6)
  for (let i=0; i<6; i++) {
    if (i) await buttons.nth(i).click()
    const link = page.locator('.detail:visible a')
    const url = new URL(await link.getAttribute('href'))
    expect(url.searchParams.get('text')).toContain((await buttons.nth(i).innerText()).toLowerCase())
    await expect(page.locator('#servicos img')).toHaveJSProperty('complete', true)
    await expect.poll(() => page.locator('#servicos img').evaluate(el => el.naturalWidth)).toBeGreaterThan(0)
  }
  const links = await page.locator('a').evaluateAll(nodes => nodes.map(node => node.href))
  expect(links.filter(l => l.includes('wa.me/')).length).toBeGreaterThan(8)
  expect(links.filter(l => l.includes('wa.me/')).every(l => l.startsWith('https://wa.me/5565992904378?text='))).toBe(true)
  expect(links).toContain('tel:+5565992904378')
  expect(links).toContain('https://www.instagram.com/ssvidros.esquadrias/')
  expect(links).toContain('https://www.threads.com/@ssvidros.esquadrias')
  expect(links.some(l => decodeURIComponent(l).includes('Travessa Itaporã'))).toBe(true)
})

test('Galeria, teclado, ampliação e todas as fotos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' })
  await page.goto('/#projetos')
  const x = () => page.locator('.rail').evaluate(el => el.scrollLeft)
  await page.locator('#projetos .controls button').last().click()
  await expect.poll(x).toBeGreaterThan(0)
  await page.locator('#projetos .controls button').first().click()
  await expect.poll(x).toBeLessThan(1)
  const first = page.locator('.project').first()
  await first.focus()
  await page.keyboard.press('Enter')
  const urls = new Set()
  for (let i=0; i<7; i++) {
    const img = page.locator('dialog img')
    await expect(page.locator('dialog small')).toContainText('0' + (i+1))
    await expect.poll(() => img.evaluate(el => el.naturalWidth)).toBeGreaterThan(1000)
    urls.add(await img.getAttribute('src'))
    await page.keyboard.press('ArrowRight')
  }
  expect(urls.size).toBe(7)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('dialog small')).toContainText('07')
  await page.keyboard.press('Escape')
  await expect(first).toBeFocused()
})

test('Menu, toque e gesto para passar a foto', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch:true, viewport:{width:375,height:667}, reducedMotion:'reduce' })
  await page.goto('/')
  await page.locator('.menu').tap()
  await page.locator('[href="#projetos"]').first().tap()
  await page.locator('.project').first().tap()
  const photo = page.locator('dialog img')
  await photo.dispatchEvent('touchstart', { touches: [{identifier:0,clientX:280,clientY:200}] })
  await photo.dispatchEvent('touchend', { changedTouches: [{identifier:0,clientX:70,clientY:200}] })
  await expect(page.locator('dialog small')).toContainText('02')
  await page.locator('.close').tap()
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.close()
})

test('Acessibilidade automatizada', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
  expect(result.violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([])
})

test('Encaixe curto sem prender a rolagem nos dois sentidos', async ({ page }) => {
  await page.setViewportSize({ width:1440, height:900 })
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.wheel(0, 120)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.waitForTimeout(480)
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(80)
  const top = await page.evaluate(() => document.querySelector('#servicos').offsetTop - document.querySelector('header').offsetHeight)
  for (const y of [top-52, top+52]) {
    if (y > top) {
      await page.evaluate(top => scrollTo({ top:top+200, behavior:"instant" }), top)
      await page.waitForTimeout(220)
    }
    await page.evaluate(y => scrollTo({ top:y, behavior:'instant' }), y)
    await expect.poll(() => page.evaluate(top => Math.abs(scrollY - top), top)).toBeLessThan(2)
  }
})
