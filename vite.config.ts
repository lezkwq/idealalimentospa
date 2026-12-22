import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { company, departments, socials } from './src/content'
import { renderHome, renderPrivacy } from './src/render'

const routes = {
  home: {
    path: '/',
    title: 'Ideal Alimentos | Indústria de alimentos em Ananindeua, PA',
    description: 'Conheça as marcas da Ideal Alimentos, as linguiças, os cortes suínos e a maniçoba paraense. Fale com o comercial para comprar para sua empresa.',
    render: renderHome,
  },
  privacy: {
    path: '/privacidade/',
    title: 'Política de Privacidade | Ideal Alimentos',
    description: 'Saiba como funciona a navegação no site da Ideal Alimentos e como solicitar informações sobre seus dados.',
    render: renderPrivacy,
  },
} as const

function validatedOrigin(input: string | undefined) {
  if (!input) return ''
  const url = new URL(input)
  if (url.protocol !== 'https:' || url.href !== url.origin + '/') {
    throw new Error('SITE_ORIGIN deve conter apenas uma origem HTTPS validada.')
  }
  return url.origin
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const origin = validatedOrigin(env.SITE_ORIGIN)
  const indexable = Boolean(origin && env.SITE_INDEXABLE === 'true')

  return {
    build: {
      assetsInlineLimit: 0,
      rollupOptions: {
        input: {
          home: fileURLToPath(new URL('./index.html', import.meta.url)),
          privacy: fileURLToPath(new URL('./privacidade/index.html', import.meta.url)),
        },
      },
    },
    plugins: [{
      name: 'ideal-static-pages',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          const isPrivacy = ctx.filename.endsWith('/privacidade/index.html') ||
            ctx.filename.endsWith('\\privacidade\\index.html')
          const route = isPrivacy ? routes.privacy : routes.home
          const imageUrl = origin + '/images/site/compartilhamento.png'
          const url = origin + route.path
          const organization = {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: company.name,
            legalName: company.legalName,
            taxID: company.cnpj,
            ...(origin ? { url: origin } : {}),
            logo: origin + '/images/marcas/ideal.png',
            address: {
              '@type': 'PostalAddress',
              streetAddress: company.street + ', ' + company.district,
              addressLocality: company.city,
              addressRegion: company.region,
              addressCountry: 'BR',
            },
            sameAs: socials.map(item => item.href),
            contactPoint: {
              '@type': 'ContactPoint',
              telephone: departments[0].contacts[0].href.slice(4),
              email: departments[0].contacts[3].label,
              contactType: 'sales',
              availableLanguage: 'pt-BR',
            },
          }
          const metadata = [
            `<title>${route.title}</title>`,
            `<meta name="description" content="${route.description}">`,
            `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, nofollow'}">`,
            `<link rel="icon" type="image/png" sizes="32x32" href="/images/site/favicon.png">`,
            `<link rel="icon" type="image/png" sizes="48x48" href="/images/site/favicon-48.png">`,
            `<link rel="apple-touch-icon" sizes="180x180" href="/images/site/apple-touch-icon.png">`,
            '<meta property="og:locale" content="pt_BR">',
            '<meta property="og:type" content="website">',
            '<meta property="og:site_name" content="Ideal Alimentos">',
            `<meta property="og:title" content="${route.title}">`,
            `<meta property="og:description" content="${route.description}">`,
            `<meta property="og:image" content="${imageUrl}">`,
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta property="og:image:alt" content="Logotipo Ideal Alimentos sobre fundo vinho">',
            '<meta name="twitter:card" content="summary_large_image">',
            `<meta name="twitter:title" content="${route.title}">`,
            `<meta name="twitter:description" content="${route.description}">`,
            `<meta name="twitter:image" content="${imageUrl}">`,
            '<meta name="twitter:image:alt" content="Logotipo Ideal Alimentos sobre fundo vinho">',
            ...(origin ? [`<meta property="og:url" content="${url}">`] : []),
            ...(indexable ? [`<link rel="canonical" href="${url}">`] : []),
            ...(!isPrivacy ? [`<script type="application/ld+json">${JSON.stringify(organization)}</script>`] : []),
          ].join('\n  ')
          return html.replace('<!-- metadata -->', () => metadata).replace('<!-- content -->', route.render)
        },
      },
      generateBundle() {
        const robots = indexable
          ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
          : 'User-agent: *\nDisallow:\n'
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
        if (!indexable) return
        const urls = Object.values(routes).map(route => `<url><loc>${origin}${route.path}</loc></url>`).join('')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
        })
      },
    }],
  }
})
