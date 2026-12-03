export const seed = '7K#mQ9$xL2@vR8!pN5&zW4^tY6*B3jF'

// Keyed draws keep existing routes stable as new controls are added.
export function draw(key, min, max, source = seed) {
  let h = 2166136261
  for (const ch of source + '/' + key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  return min + (h >>> 0) % (max - min + 1)
}
export function theme(route, source = seed) {
  const pick = (key, lo, hi) => draw(route + '/' + key, lo, hi, source)
  const hue = (draw('hue', 0, 359, source) + pick('shift', -15, 15) + 360) % 360
  const tone = (s, l) => 'hsl(' + hue + ' ' + s + '% ' + l + '%)'
  const px = (k,a,b) => pick(k,a,b) + 'px'
  return {
    '--paper': tone(pick('paper', 18, 42), pick('brightness', 95, 98)),
    '--ink': tone(pick('ink', 12, 32), 12),
    '--muted': tone(10, 36),
    '--accent': tone(pick('chroma', 45, 80), pick('depth', 19, 26)),
    '--accent-dark': tone(60, 15),
    '--line': tone(19, pick('line', 77, 84)),
    '--pale': tone(pick('wash', 28, 50), 89),
    '--radius': px('radius', 8, 26),
    '--control': px('controls', 6, 24),
    '--space': px('space', 14, 24),
    '--weight': pick('weight', 6, 8) * 100,
    '--size': px('size', 38, 54),
    '--track': -pick('tracking', 15, 45) / 1000 + 'em',
    '--side': pick('side', 0, 1) ? -1 : 1,
    '--ratio': pick('ratio', 135, 185) / 100 + 'fr',
    '--columns': pick('columns', 2, 3),
    '--position': pick('crop', 25, 75) + '%',
    '--speed': pick('speed', 1200, 2200) + 'ms',
    '--lift': -pick('lift', 2, 5) + 'px',
    '--align': pick('align', 0, 1) ? 'center' : 'start',
    '--el-color-primary': 'var(--accent)',
    '--el-color-primary-dark-2': 'var(--accent-dark)',
    '--el-color-primary-light-9': 'var(--pale)',
  }
}
