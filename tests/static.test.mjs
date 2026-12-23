import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'

const dist = new URL('../dist/', import.meta.url)
const home = await readFile(new URL('index.html', dist), 'utf8')
const privacy = await readFile(new URL('privacidade/index.html', dist), 'utf8')

test('As duas rotas incluem conteúdo estático e metadados', () => {
  for (const html of [home, privacy]) {
    assert.match(html, /<html lang="pt-BR">/)
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1)
    assert.match(html, /og:locale" content="pt_BR"/)
    assert.match(html, /twitter:card" content="summary_large_image"/)
    assert.match(html, /og:image" content="[^"]*\/images\/site\/compartilhamento.png"/)
    assert.doesNotMatch(html, /data:image\/|src="https?:\/\//)
  }
  assert.match(home, /Da nossa fábrica para as prateleiras do Pará e do Amapá/)
  assert.match(home, /href="\/privacidade\/">Política de Privacidade/)
  assert.match(privacy, /href="\/">Voltar ao site/)
  assert.match(privacy, /href="mailto:ideal_alimentos@yahoo.com.br"/)
  assert.match(home, /application\/ld\+json/)
  assert.doesNotMatch(home, /postalCode/)
})

test('As fotos selecionadas são JPEGs físicos, distintos e referenciados', async () => {
  const hashes = new Set()
  for (const [folder, count] of [['historia', 2], ['tradicionais', 8], ['torresmo', 8], ['campanha', 4], ['destaque', 2]]) {
    const dir = new URL(`images/${folder}/`, dist)
    const names = await readdir(dir)
    assert.equal(names.length, count)
    for (const name of names) {
      assert.match(name, /^[a-z-]+\.jpg$/)
      const buffer = await readFile(new URL(name, dir))
      assert.equal(buffer.subarray(0, 3).toString('hex'), 'ffd8ff')
      hashes.add(createHash('sha256').update(buffer).digest('hex'))
      assert.ok(home.includes(`/images/${folder}/${name}`))
    }
  }
  assert.equal(hashes.size, 24)
  for (const [folder, count] of [['marcas', 5], ['site', 7]]) {
    const dir = new URL(`images/${folder}/`, dist)
    const names = await readdir(dir)
    assert.equal(names.length, count)
    for (const name of names) {
      assert.match(name, /^[a-z0-9-]+\.png$/)
      const buffer = await readFile(new URL(name, dir))
      assert.equal(buffer.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    }
  }
})

test('A estrutura corresponde à galeria e às fotografias reais aprovadas', async () => {
  assert.doesNotMatch(home, /Sugestões de preparo|Ampliar foto|id="previous"|id="next"|id="range"|<dialog|\/preparos\/|revenda\.jpg/)
  assert.doesNotMatch(home, /Contato por setor|A linha Torresmo tem oito opções/)
  assert.match(home, /Quer revender os<\/span><span>produtos da Ideal\?/)
  assert.match(home, /Desde 1992, produzimos em Ananindeua alimentos para supermercados, mercadinhos, distribuidores, açougues e restaurantes do Pará e do Amapá\./)
  await assert.rejects(readdir(new URL('images/preparos/', dist)), { code: 'ENOENT' })
  await assert.rejects(readFile(new URL('images/campanha/revenda.jpg', dist)), { code: 'ENOENT' })
  const script = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(script, /#previous|#next|#range|photo-viewer|photoPan|photoZoom|updateCarousel/)
  const render = await readFile(new URL('../src/render.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(render, /photoLink|photoViewer/)
})

test('Equipe autêntica, sequência institucional e ambientação de revenda', async () => {
  const team = await readFile(new URL('images/historia/equipe.jpg', dist))
  assert.equal(createHash('sha256').update(team).digest('hex'), 'bb0c9f5a26134eda07d6a0f4c5e701588eea35dae1bcc93d02077e998a4e553f')
  const positions = ['class="wrap history__origin"', 'class="history__present"', 'id="revenda"', 'id="rh"', 'id="contato"']
    .map(marker => home.indexOf(marker))
  assert.ok(positions.every((position, index) => position >= 0 && (index === 0 || position > positions[index - 1])))
  assert.match(home, /Quer fazer parte da equipe da Ideal Alimentos\? Envie seu currículo diretamente ao nosso setor de Recursos Humanos\./)
  assert.match(home, /srcset="\/images\/campanha\/revenda-supermercado-mobile\.jpg"/)
  assert.match(home, /src="\/images\/campanha\/revenda-supermercado-desktop\.jpg"[^>]*loading="lazy"/)
})
