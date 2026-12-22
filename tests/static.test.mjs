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
  assert.match(home, /Da nossa fábrica para as prateleiras <span>do Pará<\/span>/)
  assert.match(home, /href="\/privacidade\/">Política de Privacidade/)
  assert.match(privacy, /href="\/">Voltar ao site/)
  assert.match(privacy, /href="mailto:ideal_alimentos@yahoo.com.br"/)
  assert.match(home, /application\/ld\+json/)
  assert.doesNotMatch(home, /postalCode/)
})

test('As fotos selecionadas são JPEGs físicos, distintos e referenciados', async () => {
  const hashes = new Set()
  for (const [folder, count] of [['historia', 2], ['preparos', 7], ['torresmo', 8], ['campanha', 3]]) {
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
  assert.equal(hashes.size, 20)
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
