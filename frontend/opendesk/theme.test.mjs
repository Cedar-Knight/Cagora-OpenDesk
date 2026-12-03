import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { seed, theme, draw } from './theme.mjs'

const routes = [...readFileSync(new URL('./main.js', import.meta.url), 'utf8')
  .matchAll(/path: '[^']+', name: '([^']+)', component:/g)].map(match => match[1])

test('all named routes have distinct, reproducible styles', () => {
  assert.equal(seed, '7K#mQ9$xL2@vR8!pN5&zW4^tY6*B3jF')
  assert.equal(routes.length, 7)
  assert.equal(new Set(routes.map(name => JSON.stringify(theme(name)))).size, routes.length)
  for (const name of routes) {
    assert.deepEqual(theme(name), theme(name, seed))
    assert.notDeepEqual(theme(name), theme(name, seed + '!'))
  }
  assert.equal(draw('discover/zoom', 100, 120), 101)
  assert.equal(theme('discover')['--speed'], '1991ms')
})
