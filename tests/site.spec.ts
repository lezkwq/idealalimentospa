import { expect, test } from '@playwright/test'

const screens = [
  [320, 568], [360, 740], [390, 844], [430, 932], [768, 1024],
  [1024, 768], [1366, 768], [1440, 900], [1920, 1080],
] as const

const messages = {
  sales: 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nQuero conhecer os produtos para o meu negócio. Pode me enviar o catálogo e as condições de compra?',
  launches: 'Oi Eder! Vi os cortes suínos temperados da Torresmo no site da Ideal Alimentos.\n\nQuais cortes estão disponíveis e quais são as condições para revenda?',
  resale: 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nTenho interesse em revender os produtos da Ideal. Pode me enviar o catálogo e as condições de compra?',
  hr: 'Oi! Vim pelo site da Ideal Alimentos.\n\nGostaria de encaminhar meu currículo para a equipe de Recursos Humanos. Posso enviar por aqui?',
}

test('Metadados, favicons e compartilhamento usam PNGs decodificáveis', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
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

for (const [width, height] of screens) {
  test(`${width} × ${height}: fotografia, conteúdo e galeria`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors: string[] = []
    const foreign: string[] = []
    const assets = new Map<string, string>()
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => errors.push(request.url()))
    page.on('response', response => {
      if (!response.ok()) errors.push(`${response.status()} ${response.url()}`)
      if (!response.url().startsWith(baseURL + '/')) foreign.push(response.url())
      if (/\.(jpg|png|woff2)$/.test(response.url())) assets.set(response.url(), response.headers()['content-type'])
    })
    await page.goto('/')
    await expect(page.locator('.families li')).toHaveCount(9)
    await expect(page.locator('.families__card')).toHaveCount(9)
    await expect(page.locator('.proof__item')).toHaveCount(4)
    await expect(page.locator('.brands img')).toHaveCount(5)
    await expect(page.locator('#launch-track li')).toHaveCount(8)
    await expect(page.locator('#previous,#next,#range,dialog,[data-photo]')).toHaveCount(0)
    await expect(page.getByText('Sugestões de preparo', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Ampliar foto', { exact: true })).toHaveCount(0)
    await expect(page.locator('#revenda img')).toHaveAttribute('loading', 'lazy')
    const cta = (await page.getByRole('link', { name: 'Falar com o comercial', exact: true }).boundingBox())!
    expect(cta.y + cta.height).toBeLessThan(height)

    const track = page.locator('#launch-track')
    await expect(track).toHaveCSS('scrollbar-width', 'none')
    await track.press('ArrowRight')
    await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    await track.press('End')
    const trackBounds = (await track.boundingBox())!
    const lastBounds = (await track.locator('li').last().boundingBox())!
    expect(lastBounds.x).toBeGreaterThanOrEqual(trackBounds.x - 1)
    expect(lastBounds.x + lastBounds.width).toBeLessThanOrEqual(trackBounds.x + trackBounds.width + 1)
    await track.press('Home')
    await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBe(0)

    const images = await page.locator('img').evaluateAll(async items => Promise.all(items.map(async node => {
      const image = node as HTMLImageElement
      image.loading = 'eager'
      await image.decode()
      return [image.naturalWidth, image.naturalHeight]
    })))
    expect(images.every(([w,h]) => w > 0 && h > 0)).toBe(true)
    const productBounds = await page.locator('.families li').evaluateAll(items => items.map(item => {
      const photo = item.querySelector('img')!.getBoundingClientRect()
      const media = item.querySelector('.families__media')!.getBoundingClientRect()
      const title = item.querySelector('h3')!.getBoundingClientRect()
      return photo.top >= media.top - 1 && photo.bottom <= media.bottom + 1 && photo.bottom < title.top
    }))
    expect(productBounds.every(Boolean)).toBe(true)
    const media = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      storage: [localStorage.length, sessionStorage.length, document.cookie],
      animationCount: document.getAnimations().length,
    }))
    expect(media).toEqual({ overflow: 0, storage: [0, 0, ''], animationCount: 0 })
    for (const [url, mime] of assets) {
      expect(mime).toBe(url.endsWith('.png') ? 'image/png' : url.endsWith('.jpg') ? 'image/jpeg' : 'font/woff2')
    }
    const heroAssets = [...assets.keys()].filter(url => url.includes('/campanha/hero-'))
    expect(heroAssets).toEqual([baseURL + (width <= 900 ? '/images/campanha/hero-mobile.jpg' : '/images/campanha/hero-desktop.jpg')])
    const retailAssets = [...assets.keys()].filter(url => url.includes('/campanha/revenda-supermercado-'))
    expect(retailAssets).toEqual([baseURL + `/images/campanha/revenda-supermercado-${width <= 700 ? 'mobile' : 'desktop'}.jpg`])
    const layout = await page.evaluate(() => {
      const team = document.querySelector<HTMLElement>('.history__present')!
      const image = team.querySelector('img')!
      const heading = team.querySelector('h3')!
      const description = team.querySelector('p')!
      const bounds = (el: Element) => {
        const { x, y, width, height, bottom } = el.getBoundingClientRect()
        return { x, y, width, height, bottom }
      }
      return {
        team: bounds(team), image: bounds(image), heading: bounds(heading), description: bounds(description),
        background: getComputedStyle(team).backgroundColor,
        opacity: [team, heading, description].map(el => getComputedStyle(el).opacity),
        colors: [heading, description].map(el => getComputedStyle(el).color),
        rh: bounds(document.querySelector('#rh')!), resale: bounds(document.querySelector('#revenda')!),
        footer: bounds(document.querySelector('footer')!),
      }
    })
    expect(layout.team.x).toBe(0)
    expect(layout.team.width).toBe(width)
    expect(layout.image.width).toBe(width)
    expect(layout.team.height).toBeCloseTo(layout.image.height, 1)
    if (width <= 900) {
      expect(layout.image.height).toBeGreaterThanOrEqual(height * .44)
      expect(layout.image.height).toBeLessThanOrEqual(Math.max(300, height * .56))
    } else {
      expect(layout.image.height).toBeCloseTo(width * 429 / 1158, 1)
    }
    expect(layout.heading.y).toBeGreaterThan(layout.image.y)
    expect(layout.heading.bottom).toBeLessThanOrEqual(layout.image.bottom + 1)
    expect(layout.background).toBe('rgba(0, 0, 0, 0)')
    expect(layout.opacity).toEqual(['1', '1', '1'])
    expect(layout.colors[0]).toBe('rgb(255, 255, 255)')
    expect(layout.description.y).toBeGreaterThan(layout.heading.y)
    expect(layout.description.bottom).toBeLessThanOrEqual(layout.image.bottom + 1)
    expect(layout.colors[1]).toBe('rgb(255, 255, 255)')
    expect((layout.heading.y + layout.description.bottom) / 2).toBeCloseTo(layout.image.y + layout.image.height / 2, 0)
    expect(layout.team.bottom).toBeLessThanOrEqual(layout.resale.y + 1)
    expect(layout.resale.bottom).toBeLessThanOrEqual(layout.rh.y + 1)
    expect(layout.rh.bottom).toBeLessThanOrEqual(layout.footer.y + 1)
    await expect(page.locator('.recruiting__actions a[href^="tel:"]')).toHaveCSS('text-decoration-line', 'none')
    await expect(page.getByRole('link', { name: 'Quero revender', exact: true })).toHaveCSS('background-color', 'rgb(255, 211, 40)')
    expect([...assets.keys()].filter(url => /preparos|revenda\.jpg/.test(url))).toEqual([])
    expect(assets.size).toBeGreaterThanOrEqual(24)
    expect(errors).toEqual([])
    expect(foreign).toEqual([])
  })
}

test('Menu, Escape, foco, âncoras, flutuante e ambas as rotas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Pular para o conteúdo')).toBeFocused()
  const menu = page.getByRole('button', { name: 'Menu' })
  const floating = page.locator('.floating')
  await expect(floating).toBeHidden()
  await menu.click()
  await expect(page.getByRole('button', { name: 'Fechar' })).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('link', { name: 'Produtos', exact: true }).click()
  await expect(page).toHaveURL(/#produtos$/)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await page.evaluate(() => window.scrollBy(0, 30))
  await expect(floating).toBeVisible()
  for (const selector of ['#linha-torresmo', '.history__present', '#rh', '#revenda', '#contato']) {
    await page.locator(selector).scrollIntoViewIfNeeded()
    await expect(floating).toBeHidden()
  }
  await expect(page.locator('#historia a')).toHaveCount(0)
  await page.getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page).toHaveURL(/\/privacidade\/$/)
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Política de Privacidade')
  await page.getByText('Voltar ao site').click()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Da nossa fábrica para as prateleiras do Pará e do Amapá')
  await page.goBack()
  await expect(page.locator('h1')).toHaveText('Política de Privacidade')
})

test('Mensagens comerciais e de RH preservadas e contatos íntegros', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const intercepted: URL[] = []
  await context.route('https://wa.me/**', async route => {
    intercepted.push(new URL(route.request().url()))
    await route.fulfill({ status: 200, body: 'Destino interceptado' })
  })
  await page.goto('/')
  for (const [label, number, text] of [
    ['Falar com o comercial', '5591981095943', messages.sales],
    ['Consultar a linha Torresmo', '5591981095943', messages.launches],
    ['Quero revender', '5591981095943', messages.resale],
    ['Enviar currículo pelo WhatsApp', '5591984174349', messages.hr],
  ]) {
    const [tab] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: label, exact: true }).click()])
    await tab.waitForLoadState()
    const url = intercepted.at(-1)!
    expect(url.pathname).toBe('/' + number)
    expect(url.searchParams.get('text')).toBe(text)
    await tab.close()
  }
  const url = new URL((await page.locator('.floating').getAttribute('href'))!)
  expect(url.pathname).toBe('/5591981095943')
  expect(url.searchParams.get('text')).toBe(messages.sales)
  const contacts = await page.locator('a[href^="tel:"],a[href^="mailto:"]').evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(contacts.sort()).toEqual([
    'tel:+5591984174349', 'tel:+5591981095943', 'tel:+5591984174348', 'tel:+5591984029921',
    'mailto:idealalimentos.comercial@gmail.com', 'tel:+5591984174348',
    'mailto:ideal.alimentos07548733@gmail.com', 'tel:+5591987645399', 'mailto:ideal_alimentos@yahoo.com.br',
    'tel:+559132353733',
  ].sort())
  await expect(page.getByText('Mix completo', { exact: true })).toBeVisible()
  await expect(page.getByText('Cortes suínos já temperados. O teu cliente só prepara, e a tua prateleira ganha uma linha nova sem trabalho de açougue.')).toBeVisible()
  await expect(page.getByText('A marca da casa desde 1992.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'SAC', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: '(91) 3235-3733', exact: true })).toHaveAttribute('href', 'tel:+559132353733')
  await expect(page.getByRole('link', { name: 'Instagram @ideal.alimentospa' })).toHaveAttribute('href', 'https://www.instagram.com/ideal.alimentospa/')
  await expect(page.getByRole('link', { name: 'Facebook Ideal Alimentos' })).toHaveAttribute('href', 'https://www.facebook.com/share/1ADyFwo2mm/')
  await expect(page.getByText('Contato por setor', { exact: true })).toHaveCount(0)
  await expect(page.locator('footer a[href="#rh"]')).toHaveCount(0)
  expect(await context.cookies()).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0,0])
})

test('Conteúdo e galeria nativa com JavaScript desativado', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } })
  const page = await context.newPage()
  await page.goto(baseURL + '/')
  await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(6)
  await expect(page.getByRole('link', { name: 'Falar com o comercial', exact: true })).toBeVisible()
  const track = page.locator('#launch-track')
  await track.press('ArrowRight')
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await expect(page.locator('#historia img')).toHaveCount(2)
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page.getByText('Quem responde pelo site')).toBeVisible()
  await context.close()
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
  const recruitment = page.getByRole('link', { name: 'Enviar currículo pelo WhatsApp', exact: true })
  await recruitment.focus()
  await expect(recruitment).toBeFocused()
  const buttonBounds = (await recruitment.boundingBox())!
  expect(buttonBounds.x + buttonBounds.width / 2).toBeCloseTo(320, 0)
  await page.keyboard.press('Tab')
  const phone = page.locator('.recruiting__actions a[href^="tel:"]')
  await expect(phone).toBeFocused()
  await expect(phone).toHaveAttribute('href', 'tel:+5591984174349')
  await expect(phone).toHaveCSS('outline-style', 'solid')
  await expect(phone).toHaveCSS('text-decoration-line', 'underline')
  await page.keyboard.press('Tab')
  await expect(page.locator('.footer__sales a').first()).toBeFocused()
})

test('Arraste com mouse, toque, rolagem vertical e mudança de orientação', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(baseURL + '/')
  const track = page.locator('#launch-track')
  await track.scrollIntoViewIfNeeded()
  const bounds = (await track.boundingBox())!
  await page.mouse.move(bounds.x + 700, bounds.y + 110)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 365, bounds.y + 110, { steps: 12 })
  await page.mouse.up()
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(100)
  await page.setViewportSize({ width: 768, height: 1024 })
  await track.press('End')
  const last = (await track.locator('li').last().boundingBox())!
  const visible = (await track.boundingBox())!
  expect(last.x + last.width).toBeLessThanOrEqual(visible.x + visible.width + 1)
  await context.close()

  const mobile = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const touch = await mobile.newPage()
  await touch.goto(baseURL + '/')
  const native = touch.locator('#launch-track')
  await native.scrollIntoViewIfNeeded()
  const client = await mobile.newCDPSession(touch)
  const target = (await native.boundingBox())!
  const y = Math.min(500, Math.max(150, Math.round(target.y + 100)))
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y }] })
  for (const x of [280, 250, 220, 190, 160, 125]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    await touch.waitForTimeout(30)
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => native.evaluate(el => el.scrollLeft)).toBeGreaterThan(30)
  await native.scrollIntoViewIfNeeded()
  const before = await touch.evaluate(() => scrollY)
  const box = (await native.boundingBox())!
  const startY = Math.min(650, Math.max(320, Math.round(box.y + 140)))
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: startY }] })
  for (const offset of [25, 60, 100, 150]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: startY - offset }] })
    await touch.waitForTimeout(30)
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => touch.evaluate(() => scrollY)).toBeGreaterThan(before + 30)
  await mobile.close()
})
