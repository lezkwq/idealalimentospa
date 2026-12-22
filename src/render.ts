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
  return `<section class="hero" id="inicio" aria-labelledby="hero-title">
    <figure class="hero__media">
      <picture>
        <source media="(max-width: 900px)" srcset="/images/campanha/hero-mobile.jpg" width="1080" height="1536">
        ${img({ src: '/images/campanha/hero-desktop.jpg', alt: '', width: 2160, height: 900 }, 'decoding="async" fetchpriority="high"')}
      </picture>
      <figcaption class="sr-only"><span class="hero__alt-desktop">Lombo, picanha e medalhão de copa lombo da linha Torresmo sobre uma bancada, junto a carne suína assada.</span><span class="hero__alt-mobile">Picanha e lombo da linha Torresmo sobre uma bancada, junto a carne suína assada.</span></figcaption>
    </figure>
    <div class="wrap hero__inner">
      <div class="hero__copy">
        <p class="eyebrow">Ideal Alimentos • Ananindeua, Pará</p>
        <h1 id="hero-title">Da nossa fábrica para as prateleiras <span>do Pará</span></h1>
        <p>Desde 1992, nossa família produz alimentos em Ananindeua. Hoje, fornecemos linguiças, defumados e pratos paraenses para mercados, distribuidores e restaurantes.</p>
        ${button(whatsappLinks.sales, 'Falar com o comercial', true)}
      </div>
    </div>
  </section>`
}


function productLines() {
  return `<section class="wrap section" id="produtos" aria-labelledby="products-title">
    <div class="section-heading" data-reveal>
      <h2 id="products-title">Nossas linhas de produtos</h2>
      <p>Conheça alguns dos produtos que fabricamos em Ananindeua.</p>
    </div>
    <figure class="preparations">
      <figcaption>Sugestões de preparo</figcaption>
      <ul class="families">
        ${families.map(line => `<li>
          <div class="families__media">
            ${img({ src: `/images/preparos/${line.file}.jpg`, alt: line.alt, width: 640, height: 480 })}
          </div>
          <h3>${line.name}</h3>
          <p>${line.description}</p>
        </li>`).join('')}
      </ul>
    </figure>
  </section>`
}


function newProducts() {
  return `<section class="launches" id="lancamentos" aria-labelledby="launch-title">
    <div class="wrap">
      <div class="section-heading launches__heading" data-reveal>
        ${img(brands[1])}
        <h2 id="launch-title">Conheça os novos cortes temperados</h2>
        <p>A linha Torresmo tem oito opções de cortes suínos temperados para o seu estabelecimento.</p>
      </div>
      <div class="carousel">
        <ul class="carousel__track" id="launch-track" tabindex="0" aria-label="Cortes suínos temperados da Torresmo">
          ${launches.map(item => `<li><figure>${launchPhoto(item.file)}<figcaption>${item.name}</figcaption></figure></li>`).join('')}
        </ul>
        <div class="carousel__controls" hidden>
          <button type="button" id="previous" aria-label="Anterior" aria-controls="launch-track" disabled></button>
          <span id="range" role="status"></span>
          <button type="button" id="next" aria-label="Próximo" aria-controls="launch-track"></button>
        </div>
      </div>
      <div class="launch-call" id="linha-torresmo">
        ${button(whatsappLinks.launches, 'Consultar a linha Torresmo', true)}
      </div>
    </div>
  </section>`
}


function brandList() {
  return `<section class="wrap section" id="marcas" aria-labelledby="brands-title">
    <div class="section-heading" data-reveal><h2 id="brands-title">Nossas marcas</h2></div>
    <ul class="brands">${brands.map(brand => `<li>${img(brand)}</li>`).join('')}</ul>
  </section>`
}

function photoLink(asset: ImageAsset, label: string) {
  return `<a class="history__photo" href="${asset.src}" data-photo aria-label="Ampliar foto: ${label}">
    <div class="history__frame">${img(asset)}</div>
    <span class="history__enlarge" aria-hidden="true">Ampliar foto</span>
  </a>`
}

function history() {
  return `<section class="history" id="historia" aria-labelledby="history-title">
    <div class="wrap history__origin">
      <div class="history__heading">
        <p class="history__year">1992</p>
        <h2 id="history-title" data-reveal>Tudo começou na Churrascaria Tucuruvi</h2>
      </div>
      <figure class="history__archive">
        ${photoLink(photo.archive, 'Churrascaria Tucuruvi')}
        <figcaption>Churrascaria Tucuruvi</figcaption>
      </figure>
      <div class="history__story">
        <p>No começo, nossa família preparava os produtos para servir na própria churrascaria, em Ananindeua.</p>
        <p>Os pedidos cresceram e o que saía da nossa cozinha começou a chegar às prateleiras dos supermercados do Pará.</p>
      </div>
    </div>
    <figure class="history__present">
      <div class="history__team">
        ${photoLink(photo.team, 'Equipe da Ideal Alimentos')}
      </div>
      <figcaption class="wrap history__caption">
        <h3>Nossa equipe hoje</h3>
        <p>Com o tempo, investimos em tecnologia e ampliamos a produção. Hoje, nossa equipe cuida da qualidade de cada produto que sai da fábrica.</p>
      </figcaption>
    </figure>
  </section>`
}

function photoViewer() {
  return `<dialog class="photo-viewer" id="photo-viewer" aria-labelledby="photo-viewer-title">
    <div class="photo-viewer__bar">
      <h2 id="photo-viewer-title">Foto ampliada</h2>
      <div class="photo-viewer__actions">
        <button type="button" id="photo-zoom" aria-controls="photo-pan">Ampliar</button>
        <form method="dialog"><button type="submit" autofocus>Fechar</button></form>
      </div>
    </div>
    <div class="photo-viewer__pan" id="photo-pan" tabindex="0" aria-label="Área da fotografia"></div>
  </dialog>`
}

function resale() {
  return `<section class="resale" id="revenda" aria-labelledby="resale-title">
    ${img({ src: '/images/campanha/revenda.jpg', alt: '', width: 1800, height: 720 }, 'class="resale__photo" loading="lazy" decoding="async"')}
    <div class="wrap resale__inner">
      <div class="resale__copy" data-reveal>
        <h2 id="resale-title">Leve os produtos da Ideal para o seu negócio</h2>
        <p>Fale com a nossa equipe para consultar os produtos disponíveis e as condições de compra.</p>
        ${button(whatsappLinks.resale, 'Quero revender', true)}
      </div>
    </div>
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
    ${hero()}${productLines()}${newProducts()}${brandList()}${history()}${resale()}${recruiting()}
  </main>${footer()}${photoViewer()}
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
