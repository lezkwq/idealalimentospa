import { brands, company, departments, families, familyLink, highlights, hr, launches, nav, photo, privacy, proof, socials, whatsappLinks } from './content'

const external = 'target="_blank" rel="noopener noreferrer"'
type ImageAsset = { src: string; alt: string; width: number; height: number }

function img(asset: ImageAsset, attributes = 'loading="lazy" decoding="async"') {
  return `<img src="${asset.src}" width="${asset.width}" height="${asset.height}" alt="${asset.alt}" ${attributes}>`
}

function launchPhoto(file: string, attributes?: string) {
  return img({ src: `/images/torresmo/${file}.jpg`, alt: '', width: 600, height: 800 }, attributes)
}

const skip = '<a class="skip" href="#conteudo">Pular para o conteúdo</a>'

function button(href: string, label: string, yellow = false, variant = '') {
  return `<a class="button${yellow ? ' button--yellow' : ''}${variant ? ` button--${variant}` : ''}" href="${href}" ${external}>${label}</a>`
}

function header() {
  return `${skip}<header class="header">
    <div class="topbar">
      <div class="wrap topbar__inner">
        <span class="topbar__place">Ananindeua, PA</span>
        <div class="topbar__links">
          <a href="${whatsappLinks.sales}" ${external}>Comercial (91) 98109-5943</a>
          <a href="${socials[0].href}" ${external}>Instagram</a>
        </div>
      </div>
    </div>
    <div class="wrap header__inner">
      <a class="header__logo" href="#inicio" aria-label="Ideal Alimentos, voltar ao início">${img(brands[0], '')}</a>
      <button id="menu-button" class="menu-button" type="button" aria-controls="nav" aria-expanded="false" hidden>Menu</button>
      <div class="nav-panel">
        <nav id="nav" aria-label="Navegação principal">
          ${nav.map(([text, id]) => `<a href="#${id}">${text}</a>`).join('')}
        </nav>
        ${button(whatsappLinks.sales, 'WhatsApp comercial', true, 'header')}
      </div>
    </div>
  </header>`
}

function hero() {
  return `<section class="hero" id="inicio" aria-labelledby="hero-title">
    <figure class="hero__media">
      <picture>
        <source media="(max-width: 900px)" srcset="/images/campanha/hero-mobile.jpg" width="1080" height="1920">
        ${img({ src: '/images/campanha/hero-desktop.jpg', alt: '', width: 2160, height: 900 }, 'decoding="async" fetchpriority="high"')}
      </picture>
      <figcaption class="sr-only"><span class="hero__alt-desktop">Lombo, picanha e medalhão de copa lombo da linha Torresmo sobre uma bancada, junto a carne suína assada.</span><span class="hero__alt-mobile">Picanha e lombo da linha Torresmo sobre uma bancada, junto a carne suína assada.</span></figcaption>
    </figure>
    <div class="wrap hero__inner">
      <div class="hero__copy">
        <p class="eyebrow eyebrow--light">Indústria de alimentos em Ananindeua</p>
        <h1 id="hero-title">Da nossa fábrica para as prateleiras do Pará e do Amapá</h1>
        <p>Desde 1992, produzimos em Ananindeua alimentos para supermercados, mercadinhos, distribuidores, açougues e restaurantes do Pará e do Amapá.</p>
        ${button(whatsappLinks.sales, 'Falar com o comercial', true)}
      </div>
    </div>
  </section>`
}

function proofBand() {
  return `<section class="proof" aria-label="Resumo comercial da Ideal Alimentos">
    <div class="wrap proof__grid">
      ${proof.map(item => `<div class="proof__item" data-reveal><strong>${item.value}</strong><span>${item.label}</span></div>`).join('')}
    </div>
  </section>`
}

function highlightBand() {
  return `<section class="highlights" id="destaques" aria-labelledby="highlights-title">
    <div class="wrap">
      <div class="section-heading" data-reveal>
        <p class="eyebrow">Produtos principais</p>
        <h2 id="highlights-title"><span>Maniçoba e feijoada</span><span>prontas para revender</span></h2>
        <p>Os dois pratos que o cliente procura pelo nome, prontos para a prateleira do teu mercado e para a cozinha do teu restaurante.</p>
      </div>
      <ul class="highlights__grid">
        ${highlights.map(item => `<li data-reveal>
          <a class="highlights__card" href="${familyLink(item.name)}" ${external} aria-label="Consultar ${item.name} pelo WhatsApp">
            ${img(item)}
            <span class="highlights__caption">
              <strong>${item.name}</strong>
              <span>${item.description}</span>
              <span class="highlights__call">Consultar produto</span>
            </span>
          </a>
        </li>`).join('')}
      </ul>
    </div>
  </section>`
}

function productLines() {
  return `<section class="products" id="produtos" aria-labelledby="products-title">
    <div class="wrap">
      <div class="section-heading" data-reveal>
        <p class="eyebrow">Portfólio Ideal</p>
        <h2 id="products-title"><span>Nossas linhas</span><span>de produtos</span></h2>
        <p>Nove linhas feitas no Pará, para a prateleira do teu mercado e para a cozinha do teu restaurante.</p>
      </div>
      <ul class="families">
        ${families.map(line => `<li data-reveal>
          <a class="families__card" href="${familyLink(line.name)}" ${external} aria-label="Consultar linha de ${line.name} pelo WhatsApp">
            <span class="families__media">
              ${img({ src: 'src' in line ? line.src : `/images/tradicionais/${line.file}.jpg`, alt: line.alt, width: line.width, height: line.height })}
            </span>
            <h3>${line.name}</h3>
            <p>${line.description}</p>
            <span class="families__call">Consultar linha</span>
          </a>
        </li>`).join('')}
      </ul>
    </div>
  </section>`
}

function newProducts() {
  return `<section class="launches" id="lancamentos" aria-labelledby="launch-title">
    <div class="wrap">
      <div class="section-heading launches__heading" data-reveal>
        ${img(brands[1])}
        <p class="eyebrow">Linha Torresmo</p>
        <h2 id="launch-title"><span>Novos cortes</span><span>temperados</span></h2>
        <p>Cortes suínos já temperados. O teu cliente só prepara, e a tua prateleira ganha uma linha nova sem trabalho de açougue.</p>
      </div>
      <div class="launches__carousel">
        <ul class="launches__track" id="launch-track" tabindex="0" aria-label="Cortes suínos temperados da Torresmo">
          ${launches.map(item => `<li><figure>${launchPhoto(item.file)}<figcaption><span>${item.name}</span></figcaption></figure></li>`).join('')}
        </ul>
        <div class="launch-controls" id="launch-controls">
          <button class="launch-arrow" id="launch-prev" type="button" aria-label="Ver cortes anteriores"><span aria-hidden="true">‹</span></button>
          <div class="launch-dots" id="launch-dots" aria-label="Escolher corte">
            ${launches.map((item, index) => `<button type="button" data-launch-dot="${index}" aria-label="Ver ${item.name}"${index === 0 ? ' aria-current="true"' : ''}></button>`).join('')}
          </div>
          <button class="launch-arrow" id="launch-next" type="button" aria-label="Ver próximos cortes"><span aria-hidden="true">›</span></button>
        </div>
      </div>
      <div class="launch-call" id="linha-torresmo">
        ${button(whatsappLinks.launches, 'Consultar a linha Torresmo', false, 'outline-red')}
      </div>
    </div>
  </section>`
}

function brandList() {
  return `<section class="brand-section" id="marcas" aria-labelledby="brands-title">
    <div class="wrap">
      <div class="section-heading brand-section__heading" data-reveal>
        <p class="eyebrow eyebrow--light">Família Ideal</p>
        <h2 id="brands-title"><span>Nossas</span><span>marcas</span></h2>
      </div>
      <ul class="brands">${brands.map(brand => `<li data-reveal><span class="brands__plate">${img(brand)}<span class="brands__role">${brand.role}</span></span></li>`).join('')}</ul>
    </div>
  </section>`
}

function history() {
  return `<section class="history" id="historia" aria-labelledby="history-title">
    <div class="wrap history__origin">
      <div class="history__heading">
        <p class="history__year">1992</p>
        <h2 id="history-title" data-reveal><span>Tudo começou na</span><span>Churrascaria Tucuruvi</span></h2>
      </div>
      <figure class="history__archive">${img(photo.archive)}</figure>
      <div class="history__story">
        <p>No começo, nossa família preparava os produtos só para servir na própria churrascaria, em Ananindeua. A produção era artesanal, feita para a nossa mesa e para os nossos clientes.</p>
        <p>O sabor conquistou o público, os pedidos cresceram e a cozinha virou fábrica. Em 1992 nasceu a Ideal Alimentos, e o que a gente servia na churrascaria começou a chegar às prateleiras das maiores redes varejistas do mercado.</p>
        <p>De lá para cá são mais de 30 anos. Investimos em tecnologia, reorganizamos os processos e multiplicamos nossa capacidade de produção, sem perder o jeito de fazer que o paraense já conhece.</p>
      </div>
    </div>
    <figure class="history__present" aria-labelledby="team-title">
      ${img(photo.team)}
      <figcaption class="history__caption">
        <h3 id="team-title">Nossa equipe hoje</h3>
        <p><span class="history__description-full">Hoje a Ideal tem um portfólio amplo, com cinco marcas e nove linhas de produtos. Nossa equipe cuida da qualidade de cada item que sai da fábrica.</span><span class="history__description-short">Cinco marcas, nove linhas e uma equipe cuidando da qualidade de cada item que sai da fábrica.</span></p>
      </figcaption>
    </figure>
  </section>`
}

function resale() {
  return `<section class="resale" id="revenda" aria-labelledby="resale-title">
    <div class="wrap resale__grid">
      <div class="resale__copy" data-reveal>
        <p class="eyebrow eyebrow--light">Comercial Ideal</p>
        <h2 id="resale-title"><span>Quer revender os</span><span>produtos da Ideal?</span></h2>
        <p>Atendemos o Pará e o Amapá, no Amapá por distribuidora. Pede o catálogo completo e as condições de compra pelo WhatsApp. A equipe comercial responde direto, sem cadastro e sem espera de formulário.</p>
        ${button(whatsappLinks.resale, 'Quero revender', true)}
      </div>
      <picture class="resale__media">
        <source media="(max-width: 700px)" srcset="/images/campanha/revenda-supermercado-mobile.jpg" width="1080" height="1350">
        ${img({ src: '/images/campanha/revenda-supermercado-desktop.jpg', alt: 'Ambientação publicitária ilustrativa de um corredor de supermercado com produtos refrigerados', width: 2160, height: 864 })}
      </picture>
    </div>
  </section>`
}

function recruiting() {
  return `<section class="recruiting" id="rh" aria-labelledby="hr-title">
    <div class="wrap recruiting__inner">
      <div class="recruiting__copy" data-reveal>
        <p class="eyebrow">Recursos Humanos</p>
        <h2 id="hr-title">Trabalhe conosco</h2>
        <p>Quer fazer parte da equipe da Ideal Alimentos? Envie seu currículo diretamente ao nosso setor de Recursos Humanos.</p>
      </div>
      <div class="recruiting__actions">
        ${button(whatsappLinks.hr, 'Enviar currículo pelo WhatsApp')}
        <a href="${hr.href}">${hr.label}</a>
      </div>
    </div>
  </section>`
}

function contactLinks(contacts: readonly { label: string; href: string }[]) {
  return `<ul>${contacts.map(item => `<li><a href="${item.href}">${item.label}</a></li>`).join('')}</ul>`
}

function footer() {
  return `<footer id="contato">
    <div class="wrap footer__inner">
      <div class="footer__columns">
        <section class="footer__sales" aria-labelledby="sales-title">
          <h2 id="sales-title">Comercial</h2>
          ${contactLinks(departments[0].contacts)}
        </section>
        <section class="footer__others" aria-labelledby="other-title">
          <h2 id="other-title">Outros contatos</h2>
          ${departments.slice(1).map(department => `<div>
            <h3>${department.title}</h3>
            ${contactLinks(department.contacts)}
          </div>`).join('')}
        </section>
        <div class="footer__identity">
          ${img(brands[0])}
          <address>${company.street}<br>${company.district}, ${company.city}, ${company.region}, CEP ${company.postalCode}</address>
          <ul class="socials">
            ${socials.map(social => `<li><a href="${social.href}" ${external}>${img({ src: `/images/site/${social.icon}.png`, width: 64, height: 64, alt: '' })}${social.label}</a></li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="footer__base">
        <p>${company.legalName}<br>CNPJ ${company.cnpj}</p>
        <div><p>© ${new Date().getFullYear()} ${company.name}</p><a href="/privacidade/">Política de Privacidade</a></div>
      </div>
    </div>
  </footer>`
}

export function renderHome() {
  return `${header()}<main id="conteudo" tabindex="-1">
    ${hero()}${proofBand()}${highlightBand()}${productLines()}${newProducts()}${brandList()}${history()}${resale()}${recruiting()}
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
