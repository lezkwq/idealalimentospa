# Ideal Alimentos

Vitrine comercial estática para a Ideal Alimentos de Ananindeua. As rotas são `/` e `/privacidade/`.

## Desenvolvimento e prévia

Use Node.js 20.19+ ou 22.12+.

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run test:browser
npm run serve
```

`npm test` compila a prévia e valida os HTMLs e o inventário de imagens. Os testes de navegador executam o conteúdo de `dist/` em servidor estático, com o Chromium do Playwright ou com o executável indicado em `CHROME_PATH`. O servidor local usa `http://127.0.0.1:4173/` por padrão. Use `PORT` para outra porta.

## Manutenção

- `src/content.ts` reúne produtos, marcas, contatos, mensagens e textos de privacidade.
- `src/render.ts` gera o HTML no build. `src/main.ts` acrescenta os comportamentos à página principal.
- `public/images/` armazena as fotografias em JPG e as marcas em PNG. `public/fonts/` inclui Montserrat, DM Sans e Barlow Condensed em WOFF2 com suas licenças OFL. Barlow Condensed preserva a tipografia da seção de marcas.

A saída estática fica em `dist/`. Por padrão, as páginas incluem `noindex, nofollow`. Depois de validar a origem HTTPS, defina `SITE_ORIGIN` para as URLs absolutas de compartilhamento. Defina também `SITE_INDEXABLE=true` quando houver aprovação para indexar e emitir canonical, robots e sitemap.

Símbolos sociais rasterizados localmente a partir das versões de marca do [WhatsApp](https://commons.wikimedia.org/wiki/File:WhatsApp_Logo_green.svg), [Instagram](https://commons.wikimedia.org/wiki/File:Instagram_icon.png) e [Facebook](https://commons.wikimedia.org/wiki/File:2023_Facebook_icon.svg).
