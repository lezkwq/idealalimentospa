import { brands, company, departments, families, hr, launches, nav, photo, privacy, socials, whatsappLinks } from './content'

const external = 'target="_blank" rel="noopener noreferrer"'
type ImageAsset = { src: string; alt: string; width: number; height: number }

function img(asset: ImageAsset, attributes = 'loading="lazy" decoding="async"') {
  return `<img src="${asset.src}" width="${asset.width}" height="${asset.height}" alt="${asset.alt}" ${attributes}>`
}

function launchPhoto(file: string, attributes?: string) {
  return img({ src: `/images/torresmo/${file}.jpg`, alt: '', width: 600, height: 800 }, attributes)
}

const skip = '<a class="skip" href="#conteudo">Pular para o conteúdo</a>'

function button(href: string, label: string, yellow = false) {
  return `<a class="button${yellow ? ' button--yellow' : ''}" href="${href}" ${external}>${label}</a>`
}

function header() {
  return `${skip}<header class="header">
    <div class="wrap header__inner">
      <a class="header__logo" href="#inicio">${img(brands[0], '')}</a>
      <button id="menu-button" class="menu-button" type="button" aria-controls="nav" aria-expanded="false" hidden>Menu</button>
      <div class="nav-panel">
        <nav id="nav" aria-label="Navegação principal">
          ${nav.map(([text, id]) => `<a href="#${id}">${text}</a>`).join('')}
        </nav>
      </div>
    </div>
  </header>`
}

function hero() {
  return `<section class="wrap hero" id="inicio" aria-labelledby="hero-title">
    <div class="hero__copy">
      <p class="eyebrow">Ideal Alimentos • Ananindeua, Pará</p>
      <h1 id="hero-title">Da nossa fábrica para as prateleiras do Pará</h1>
      <p>Produzimos linguiças, defumados, cortes suínos e pratos como a maniçoba paraense. Atendemos supermercados, distribuidores e outros negócios do setor de alimentos.</p>
      ${button(whatsappLinks.sales, 'Falar com o comercial')}
    </div>
    <figure class="hero__products">
      <figcaption class="sr-only"><span class="hero__alt-full">Picanha, lombo e medalhão de copa lombo da linha Torresmo</span><span class="hero__alt-short">Picanha e lombo da linha Torresmo</span></figcaption>
      <div class="hero__lombo">${launchPhoto('lombo', 'decoding="async" fetchpriority="high"')}</div>
      <div class="hero__picanha">${launchPhoto('picanha', 'decoding="async" fetchpriority="high"')}</div>
      <picture class="hero__medalhao">
        <source media="(min-width: 360px)" srcset="/images/torresmo/medalhao.jpg">
        ${launchPhoto('picanha', 'decoding="async"')}
      </picture>
    </figure>
  </section>`
}

function productLines() {
  return `<section class="wrap section" id="produtos" aria-labelledby="products-title">
    <div class="section-heading" data-reveal>
      <h2 id="products-title">Nossas linhas de produtos</h2>
      <p>Conheça alguns dos produtos que fabricamos em Ananindeua.</p>
    </div>
    <ul class="families">
      ${families.map(line => `<li data-reveal>
        ${img({ src: `/images/tradicionais/${line.file}.jpg`, alt: line.alt, width: 300, height: 220 })}
        <div><h3>${line.name}</h3><p>${line.description}</p></div>
      </li>`).join('')}
    </ul>
  </section>`
}

function newProducts() {
  return `<section class="wrap section" id="lancamentos" aria-labelledby="launch-title">
    <div class="section-heading" data-reveal>
      <p class="eyebrow">Lançamentos</p>
      <h2 id="launch-title">Cortes suínos temperados da Torresmo</h2>
    </div>
    <div class="carousel">
      <ul class="carousel__track" id="launch-track" tabindex="0" aria-label="Cortes suínos temperados da Torresmo">
        ${launches.map(item => `<li><figure>${launchPhoto(item.file)}<figcaption>${item.name}</figcaption></figure></li>`).join('')}
      </ul>
      <div class="carousel__controls" hidden>
        <button type="button" id="previous" aria-controls="launch-track" disabled>Anterior</button>
        <span id="range" role="status"></span>
        <button type="button" id="next" aria-controls="launch-track">Próximo</button>
      </div>
    </div>
    <div class="launch-call" id="linha-torresmo">
      <p>Quer incluir esses produtos no seu próximo pedido?</p>
      ${button(whatsappLinks.launches, 'Consultar a linha Torresmo', true)}
    </div>
  </section>`
}

function brandList() {
  return `<section class="wrap section" id="marcas" aria-labelledby="brands-title">
    <div class="section-heading" data-reveal><h2 id="brands-title">Nossas marcas</h2></div>
    <ul class="brands">${brands.map(brand => `<li data-reveal>${img(brand)}</li>`).join('')}</ul>
  </section>`
}

function history() {
  return `<section class="wrap section history" id="historia" aria-labelledby="history-title">
    <h2 id="history-title" data-reveal>Tudo começou na Churrascaria Tucuruvi</h2>
    <figure class="history__archive" data-reveal>
      ${img(photo.archive)}
      <figcaption>Churrascaria Tucuruvi</figcaption>
    </figure>
    <p class="history__first" data-reveal>Em 1992, nossa família preparava os primeiros produtos para servir na própria churrascaria. Com o tempo, o que saía da nossa cozinha passou a chegar também às prateleiras dos supermercados do Pará.</p>
    <figure class="history__team" data-reveal>${img(photo.team)}</figure>
    <p class="history__last" data-reveal>Quando os pedidos cresceram, investimos em tecnologia e ampliamos a produção em Ananindeua. Hoje, a nossa equipe cuida da qualidade de cada produto que sai da fábrica.</p>
  </section>`
}

function recruiting() {
  return `<section class="recruiting" id="rh" aria-labelledby="hr-title">
    <div class="wrap recruiting__inner">
      <div data-reveal>
        <h2 id="hr-title">Trabalhe conosco</h2>
        <p>Para enviar seu currículo, fale diretamente com a nossa equipe de Recursos Humanos.</p>
      </div>
      <div class="recruiting__actions">
        ${button(whatsappLinks.hr, 'Enviar currículo pelo WhatsApp')}
        <a href="${hr.href}">${hr.label}</a>
      </div>
    </div>
  </section>`
}

function footer() {
  return `<footer id="contato">
    <div class="wrap footer__inner">
      <h2>Contato por setor</h2>
      <div class="departments">
        ${departments.map(department => `<div>
          <h3>${department.title}</h3>
          <ul>${department.contacts.map(item => `<li><a href="${item.href}">${item.label}</a></li>`).join('')}</ul>
        </div>`).join('')}
        <a class="footer__hr" href="#rh">Recursos Humanos</a>
      </div>
      <div class="footer__identity">
        ${img(brands[0])}
        <div>
          <address>${company.street}<br>${company.district}, ${company.city}, ${company.region}</address>
          <p>${company.legalName}<br>CNPJ ${company.cnpj}</p>
        </div>
        <ul class="socials">
          ${socials.map(social => `<li><a href="${social.href}" ${external}>${img({ src: `/images/site/${social.icon}.png`, width: 64, height: 64, alt: '' })}${social.label}</a></li>`).join('')}
        </ul>
      </div>
      <div class="footer__base">
        <p>© ${new Date().getFullYear()} ${company.name}</p>
        <a href="/privacidade/">Política de Privacidade</a>
      </div>
    </div>
  </footer>`
}

export function renderHome() {
  return `${header()}<main id="conteudo" tabindex="-1">
    ${hero()}${productLines()}${newProducts()}${brandList()}${history()}${recruiting()}
  </main>${footer()}
  <a class="floating" href="${whatsappLinks.sales}" ${external} aria-label="Falar com o comercial pelo WhatsApp" hidden>
    ${img({ src: '/images/site/whatsapp.png', width: 128, height: 128, alt: '' })}
  </a>`
}

export function renderPrivacy() {
  return `${skip}<header class="privacy-header"><div class="reading">
    <a href="/">${img(brands[0], '')}</a><a class="return" href="/">Voltar ao site</a>
  </div></header>
  <main class="reading privacy" id="conteudo" tabindex="-1">
    <h1>Política de Privacidade</h1>
    ${privacy.map(group => `<section><h2>${group.title}</h2>${group.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}</section>`).join('')}
  </main>`
}
