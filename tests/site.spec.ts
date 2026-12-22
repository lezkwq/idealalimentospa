import { expect, test } from '@playwright/test'

const widths = [320, 360, 390, 430, 768, 1024, 1366, 1440, 1920]
const message = {
  sales: 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nQuero conhecer os produtos para o meu negócio. Pode me enviar o catálogo e as condições de compra?',
  launches: 'Oi Eder! Vi os cortes suínos temperados da Torresmo no site da Ideal Alimentos.\n\nQuais cortes estão disponíveis e quais são as condições para revenda?',
  resale: 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nTenho interesse em revender os produtos da Ideal. Pode me enviar o catálogo e as condições de compra?',
  hr: 'Oi! Vim pelo site da Ideal Alimentos.\n\nGostaria de encaminhar meu currículo para a equipe de Recursos Humanos. Posso enviar por aqui?',
}

test('Ícones de marca e imagem social respondem como PNGs decodificáveis', async ({ page }) => {
  await page.goto('/')
  const records = await page.evaluate(async () => {
    const paths = [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"],link[rel="apple-touch-icon"]')]
      .map(link => ({ url: link.href, size: link.sizes.value }))
    const social = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')!
    paths.push({ url: social.content, size: '1200x630' })
    return await Promise.all(paths.map(async ({ url, size }) => {
      const response = await fetch(url)
      const image = await createImageBitmap(await response.blob())
      return { status: response.status, mime: response.headers.get('content-type'), size, decoded: `${image.width}x${image.height}` }
    }))
  })
  expect(records).toHaveLength(4)
  for (const record of records) {
    expect(record.status).toBe(200)
    expect(record.mime).toBe('image/png')
    expect(record.decoded).toBe(record.size)
  }
})

for (const width of widths) {
  test(`${width}px: layout, imagens e trilho`, async ({ page, baseURL }) => {
    const height = width === 360 ? 740 : width === 390 ? 844 : 900
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors: string[] = []
    const foreign: string[] = []
    const localAssets = new Map<string, string>()
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => errors.push(request.url()))
    page.on('response', response => {
      if (!response.ok()) errors.push(`${response.status()} ${response.url()}`)
      if (!response.url().startsWith(baseURL + '/')) foreign.push(response.url())
      if (/\.(jpg|png|woff2)$/.test(response.url())) {
        localAssets.set(response.url(), response.headers()['content-type'])
      }
    })
    await page.goto('/')
    await expect(page.locator('.families li')).toHaveCount(7)
    await expect(page.locator('.brands img')).toHaveCount(5)
    await expect(page.locator('#launch-track li')).toHaveCount(8)
    await expect(page.locator('#launch-track')).toHaveCSS('scrollbar-width', 'none')
    const cta = (await page.getByRole('link', { name: 'Falar com o comercial', exact: true }).boundingBox())!
    expect(cta.y + cta.height).toBeLessThan(height)
    await expect(page.locator('#range')).toHaveText(width < 701 ? '1 de 8' : width <= 920 ? '1 a 2 de 8' : '1 a 3 de 8')
    await expect(page.locator('#previous')).toBeDisabled()
    await page.locator('#next').click()
    await expect(page.locator('#range')).toHaveText(width < 701 ? '2 de 8' : width <= 920 ? '2 a 3 de 8' : '2 a 4 de 8')
    await page.locator('#launch-track').press('End')
    await expect(page.locator('#next')).toBeDisabled()
    await expect(page.locator('#range')).toHaveText(width < 701 ? '8 de 8' : width <= 920 ? '7 a 8 de 8' : '6 a 8 de 8')
    const trackBounds = (await page.locator('#launch-track').boundingBox())!
    const lastBounds = (await page.locator('#launch-track li').last().boundingBox())!
    expect(lastBounds.x).toBeGreaterThanOrEqual(trackBounds.x - 1)
    expect(lastBounds.x + lastBounds.width).toBeLessThanOrEqual(trackBounds.x + trackBounds.width + 1)
    const images = await page.locator('img').evaluateAll(async items => {
      return await Promise.all(items.map(async node => {
        const image = node as HTMLImageElement
        image.loading = 'eager'
        await image.decode()
        return [image.naturalWidth, image.naturalHeight]
      }))
    })
    expect(images.every(([w,h]) => w > 0 && h > 0)).toBe(true)
    const media = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      storage: [localStorage.length, sessionStorage.length, document.cookie],
      animationCount: document.getAnimations().length,
    }))
    expect(media).toEqual({ overflow: 0, storage: [0, 0, ''], animationCount: 0 })
    for (const [url, mime] of localAssets) {
      expect(mime).toBe(url.endsWith('.png') ? 'image/png' : url.endsWith('.jpg') ? 'image/jpeg' : 'font/woff2')
    }
    const heroAssets = [...localAssets.keys()].filter(url => url.includes('/campanha/hero-'))
    expect(heroAssets).toEqual([baseURL + (width <= 900 ? '/images/campanha/hero-mobile.jpg' : '/images/campanha/hero-desktop.jpg')])
    expect(localAssets.size).toBeGreaterThanOrEqual(24)
    expect(errors).toEqual([])
    expect(foreign).toEqual([])
  })
}

test('Menu, teclado, flutuante e navegação entre rotas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Pular para o conteúdo')).toBeFocused()
  const menu = page.getByRole('button', { name: 'Menu' })
  const floating = page.getByRole('link', { name: 'Falar com o comercial pelo WhatsApp' })
  await expect(floating).toBeHidden()
  await menu.click()
  const close = page.getByRole('button', { name: 'Fechar' })
  await expect(close).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('link', { name: 'Produtos', exact: true }).click()
  await expect(page).toHaveURL(/#produtos$/)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await page.evaluate(() => window.scrollBy(0, 30))
  await expect(floating).toBeVisible()
  await page.locator('#linha-torresmo').scrollIntoViewIfNeeded()
  await expect(floating).toBeHidden()
  await page.locator('#revenda').scrollIntoViewIfNeeded()
  await expect(floating).toBeHidden()
  await page.locator('#rh').scrollIntoViewIfNeeded()
  await expect(floating).toBeHidden()
  await page.getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page).toHaveURL(/\/privacidade\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de Privacidade')
  await page.reload()
  await page.getByText('Voltar ao site').click()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Da nossa fábrica para as prateleiras do Pará')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de Privacidade')
})

test('Links comerciais e de RH abrem a mensagem exata sem envio', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const intercepted: URL[] = []
  await context.route('https://wa.me/**', async route => {
    intercepted.push(new URL(route.request().url()))
    await route.fulfill({ status: 200, body: 'Destino interceptado' })
  })
  await page.goto('/')
  for (const [label, number, text] of [
    ['Falar com o comercial', '5591981095943', message.sales],
    ['Consultar a linha Torresmo', '5591981095943', message.launches],
    ['Quero revender', '5591981095943', message.resale],
    ['Enviar currículo pelo WhatsApp', '5591984174349', message.hr],
  ]) {
    const [tab] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: label, exact: true }).click(),
    ])
    await tab.waitForLoadState()
    const url = intercepted.at(-1)!
    expect(url.pathname).toBe('/' + number)
    expect(url.searchParams.get('text')).toBe(text)
    await tab.close()
  }
  const floating = page.locator('.floating')
  const url = new URL((await floating.getAttribute('href'))!)
  expect(url.pathname).toBe('/5591981095943')
  expect(url.searchParams.get('text')).toBe(message.sales)
  const contacts = await page.locator('a[href^="tel:"],a[href^="mailto:"]').evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(contacts.sort()).toEqual([
    'tel:+5591984174349', 'tel:+5591981095943', 'tel:+5591984174348', 'tel:+5591984029921',
    'mailto:idealalimentos.comercial@gmail.com', 'tel:+5591984174348',
    'mailto:ideal.alimentos07548733@gmail.com', 'tel:+5591987645399', 'mailto:ideal_alimentos@yahoo.com.br',
  ].sort())
  await expect(page.getByRole('link', { name: 'Instagram @ideal.alimentospa' })).toHaveAttribute('href', 'https://www.instagram.com/ideal.alimentospa/')
  await expect(page.getByRole('link', { name: 'Facebook Ideal Alimentos' })).toHaveAttribute('href', 'https://www.facebook.com/share/1ADyFwo2mm/')
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0,0])
})

test('Conteúdo, navegação e destinos disponíveis com JavaScript desativado', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 760 } })
  const page = await context.newPage()
  await page.goto(baseURL + '/')
  await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(6)
  await expect(page.getByRole('link', { name: 'Falar com o comercial', exact: true })).toBeVisible()
  await expect(page.getByText('Pernil suíno temperado', { exact: true })).toBeVisible()
  const track = page.locator('#launch-track')
  await expect(track).toHaveCSS('scrollbar-width', 'auto')
  await track.focus()
  await track.press('ArrowRight')
  await expect.poll(() => track.evaluate(node => node.scrollLeft)).toBeGreaterThan(0)
  await page.getByRole('link', { name: 'Ampliar foto: Churrascaria Tucuruvi' }).click()
  await expect(page).toHaveURL(/\/images\/historia\/churrascaria\.jpg$/)
  await page.goBack()
  await page.getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page.getByText('Quem responde pelo site')).toBeVisible()
  await context.close()
})

test('História em tamanho de leitura, visualizador, Escape e restauração da posição', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#historia')
  const archive = page.getByRole('button', { name: 'Ampliar foto: Churrascaria Tucuruvi' })
  const team = page.getByRole('button', { name: 'Ampliar foto: Equipe da Ideal Alimentos' })
  expect((await archive.locator('img').boundingBox())?.width).toBeGreaterThanOrEqual(440)
  expect((await team.locator('img').boundingBox())?.width).toBeGreaterThanOrEqual(1100)
  await page.setViewportSize({ width: 390, height: 844 })
  expect((await archive.locator('img').boundingBox())?.width).toBeGreaterThanOrEqual(340)
  expect((await team.locator('img').boundingBox())?.width).toBe(390)

  await archive.scrollIntoViewIfNeeded()
  await archive.focus()
  const scrollY = await page.evaluate(() => window.scrollY)
  await archive.press('Space')
  const dialog = page.getByRole('dialog', { name: 'Foto ampliada' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Fechar' })).toBeFocused()
  await expect(page.locator('.floating')).toBeHidden()
  await expect(dialog.locator('img')).toHaveAttribute('alt', 'Pessoas reunidas à mesa na Churrascaria Tucuruvi')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(archive).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY)

  await team.evaluate(element => {
    window.scrollBy({ top: element.getBoundingClientRect().top - 550, behavior: 'instant' })
  })
  await expect(page.locator('.floating')).toBeVisible()
  await team.click()
  await expect(page.locator('.floating')).toBeHidden()
  await expect(dialog.getByRole('img', { name: 'Equipe da Ideal Alimentos reunida em Ananindeua' })).toBeVisible()
  const pan = dialog.locator('#photo-pan')
  await expect.poll(() => pan.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
  await dialog.getByRole('button', { name: 'Ampliar', exact: true }).click()
  await expect.poll(() => pan.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(300)
  await pan.evaluate(el => { el.scrollLeft = 260 })
  expect(await pan.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await dialog.getByRole('button', { name: 'Ver foto inteira' }).click()
  await expect.poll(() => pan.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
  await dialog.getByRole('button', { name: 'Fechar' }).click()
  await expect(team).toBeFocused()
  await expect(page.locator('.floating')).toBeVisible()
})

test('Revelação única e reflow na largura efetiva de zoom de 200%', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const animate = Element.prototype.animate
      Element.prototype.animate = function (...args) {
        if (this.id === 'history-title') {
          const heading = this as HTMLElement
          heading.dataset.revealCount = String(Number(heading.dataset.revealCount ?? 0) + 1)
        }
        return animate.apply(this, args)
      }
    })
  })
  await page.goto('/')
  const history = page.locator('#history-title')
  await history.scrollIntoViewIfNeeded()
  await expect(history).toHaveAttribute('data-reveal-count', '1')
  await page.locator('h1').scrollIntoViewIfNeeded()
  await history.scrollIntoViewIfNeeded()
  await expect(history).toHaveAttribute('data-reveal-count', '1')
  await page.setViewportSize({ width: 640, height: 360 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(640)
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
})

test('Arraste com mouse, gesto de toque e ajuste do contador após redimensionamento', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(baseURL + '/')
  const track = page.locator('#launch-track')
  await track.scrollIntoViewIfNeeded()
  const bounds = (await track.boundingBox())!
  await page.mouse.move(bounds.x + 700, bounds.y + 130)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 375, bounds.y + 130, { steps: 12 })
  await page.mouse.up()
  await expect(page.locator('#range')).toHaveText('2 a 4 de 8')
  await page.setViewportSize({ width: 768, height: 900 })
  await track.press('Home')
  await expect(page.locator('#range')).toHaveText('1 a 2 de 8')
  await context.close()

  const mobile = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' })
  const touch = await mobile.newPage()
  await touch.goto(baseURL + '/')
  await touch.locator('#launch-track').scrollIntoViewIfNeeded()
  const client = await mobile.newCDPSession(touch)
  const target = (await touch.locator('#launch-track').boundingBox())!
  const y = Math.round(target.y + 100)
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y }] })
  for (const x of [285, 260, 225, 195, 160, 125]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    await touch.waitForTimeout(30)
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(touch.locator('#previous')).toBeEnabled()
  await touch.getByRole('button', { name: 'Próximo' }).tap()
  await expect(touch.locator('#range')).not.toHaveText('1 de 8')
  await touch.getByRole('button', { name: 'Ampliar foto: Equipe da Ideal Alimentos' }).tap()
  const touchViewer = touch.getByRole('dialog', { name: 'Foto ampliada' })
  await expect(touchViewer).toBeVisible()
  await touchViewer.getByRole('button', { name: 'Fechar' }).tap()
  await expect(touchViewer).toBeHidden()
  await mobile.close()
})
