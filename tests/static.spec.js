import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

// Simulate the Hostinger Git checkout. Serve files verbatim, without Vite,
// JSX transforms or a fallback to the HTML for missing assets.
test('A raiz da main funciona em hospedagem estática', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  const root = await readFile('index.html', 'utf8')
  expect(root).toEqual(await readFile('dist/index.html', 'utf8'))
  expect(root).toMatch(/src="\.\/assets\/[^"]+\.js"/)
  expect(root).not.toContain('.jsx')
  await page.route('https://static.test/**', async route => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html'
    if (path !== 'index.html' && !/^(assets|public)\//.test(path)) {
      errors.push(path)
      return route.abort()
    }
    await route.fulfill({ path })
  })
  await page.goto('https://static.test/')
  await expect(page.locator('main h1')).toContainText('Esquadrias')
  await expect(page.locator('.drift-wall')).toBeVisible()
  await page.locator('header img').evaluate(img => img.decode())
  await page.locator('.secondary').click()
  await page.locator('.project').first().click()
  await page.locator('dialog img').evaluate(img => img.decode())
  expect(errors).toEqual([])
})

test('Contato continua visível com JavaScript desabilitado', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.getByText('SS Vidros & Esquadrias', { exact: true })).toBeVisible()
  await expect(page.getByRole('link')).toHaveAttribute('href', 'https://wa.me/5565992904378')
  await page.close()
})
