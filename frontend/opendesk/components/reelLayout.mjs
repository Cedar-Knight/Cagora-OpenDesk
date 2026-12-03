// MotionSites Reelmark v2, Curve. Crop to the actual subjects, never crop a control.
export function reelLayout(count) {
  const items = Array.from({ length: count }, (_, i) => {
    const t = (i - (count - 1) / 2) * 196
    const x = t * (1 + 0.083 * (t / 706) ** 2)
    const d = Math.abs(x) / 706
    const width = 170 + 48 * d ** 2
    const y = 687 - 12 * d ** 2
    const edge = offset => 280 + 92 * (Math.abs(offset) / 706) ** 2.6
    const left = edge(x - width / 2)
    const right = edge(x + width / 2)
    const height = Math.max(left, right)
    const a = (height - left) / (2 * height)
    const b = (height - right) / (2 * height)
    const rx = 15 / width
    const ry = 15 / height
    const path = [
      'M', rx, a, 'L', 1-rx, b, 'Q', 1, b, 1, b+ry,
      'L', 1, 1-b-ry, 'Q', 1, 1-b, 1-rx, 1-b,
      'L', rx, 1-a, 'Q', 0, 1-a, 0, 1-a-ry,
      'L', 0, a+ry, 'Q', 0, a, rx, a, 'Z',
    ].join(' ')
    return { x: x-width/2, y: y-height/2, width, height, path }
  })
  const width = -2 * items[0].x
  const top = Math.min(...items.map(item => item.y))
  const height = Math.max(...items.map(item => item.y + item.height)) - top
  return {
    ratio: width / height,
    cards: items.map(item => ({
      path: item.path,
      style: {
        left: (50 + 100 * item.x / width) + '%',
        top: (100 * (item.y - top) / height) + '%',
        width: (100 * item.width / width) + '%',
        height: (100 * item.height / height) + '%',
      },
    })),
  }
}
