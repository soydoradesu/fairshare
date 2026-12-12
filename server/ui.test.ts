// Render komponen yang sama dengan aplikasi, tanpa layanan jaringan atau browser.
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { transformSync } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { analyze } from './github.ts'
import { examples } from './analytics.ts'
import type { Analysis } from '../contract.ts'

const uiRoot = new URL('../src/', import.meta.url).href
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (
      context.parentURL?.startsWith(uiRoot) &&
      specifier.startsWith('./') &&
      !specifier.endsWith('.tsx')
    ) {
      return next(specifier + '.tsx', context)
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (!url.startsWith(uiRoot) || !url.endsWith('.tsx')) return next(url, context)
    const source = transformSync(readFileSync(new URL(url), 'utf8'), {
      loader: 'tsx',
      format: 'esm',
      jsx: 'automatic',
    }).code
    return { format: 'module', shortCircuit: true, source }
  },
})
const { Dashboard } = await import('../src/Dashboard.tsx')
const { Entries } = await import('../src/Entries.tsx')
const { Landing } = await import('../src/Landing.tsx')
hook.deregister()

const controls = { busy: false, submit: async () => true }
const dashboard = (analysis: Analysis) =>
  renderToStaticMarkup(createElement(Dashboard, { analysis, back() {} }))
const demo = { fixture: true, urls: examples.map((name) => 'https://github.com/' + name) }

test('UI • form repositori, dua contoh, dan pilihan simulasi nonaktif saat awal', () => {
  const html = renderToStaticMarkup(createElement(Landing, controls))
  assert.match(html, /https:\/\/github.com\/owner\/repo/)
  for (const name of ['BaKet', 'baket-mobile', 'Analisis keduanya', 'Data simulasi'])
    assert.ok(html.includes(name))
  assert.doesNotMatch(html, /checked=/)
})

test('UI • gabungan simulasi berlabel, periode historis, chart dan atribusi', async () => {
  const html = dashboard(await analyze(demo))
  for (const label of [
    'Data simulasi',
    'Historis',
    '22 Des 2024',
    'Gabungan · 266',
    'BaKet · 164',
    'baket-mobile · 103',
    'Commit harian',
    'Data harian',
    'Distribusi commit',
    'Bot',
    'tanpa akun terhubung',
    'commit akun dibagi seluruh commit unik',
  ])
    assert.ok(html.includes(label), label)
  assert.doesNotMatch(html, /NaN|Infinity|undefined/)
})

test('UI • periode kosong dan hasil parsial tidak menampilkan grafik palsu', async () => {
  const result = await analyze({ ...demo, start: '2026-01-01', end: '2026-01-01' })
  result.repos[0].error = 'Tidak tersedia'
  const html = dashboard(result)
  assert.match(html, /Hasil parsial/)
  assert.match(html, /Tidak ada commit/)
  assert.doesNotMatch(html, /Distribusi commit|Historis/)
})

test('UI • jam per orang serta kategori berasal dari laporan mandiri', () => {
  const sample = { name: 'Tamu', date: '2026-01-01', category: 'Rapat', title: 'Diskusi', hours: 1.5 }
  const entries = [
    { ...sample, id: '1' },
    { ...sample, id: '2', name: 'Rekan', title: '<img />' },
  ]
  const html = renderToStaticMarkup(createElement(Entries, { ...controls, entries }))
  for (const label of [
    'Laporan mandiri',
    'Jam per kategori',
    'Jam per orang',
    '3 jam',
    '1,5 jam',
    '&lt;img /&gt;',
  ]) {
    assert.ok(html.includes(label), label)
  }
})
