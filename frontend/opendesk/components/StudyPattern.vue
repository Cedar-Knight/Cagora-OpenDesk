<script setup>
// Stable per slot. No randomness during rendering or hydration.
const props = defineProps({ index: { type: Number, required: true } })
const colors = ['var(--accent)', 'var(--pale)', 'var(--ink)', 'var(--paper)']
function pattern(index) {
  let seed = 20261203 + index * 997
  const draw = n => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
  const columns = colors.length
  const rows = Math.round(columns / 0.7111)
  const base = draw(columns)
  const radius = ['50%', '100% 0', '100% 0 0', '50% 50% 0 0'][draw(4)]
  return {
    background: colors[base],
    columns, rows,
    cells: Array.from({ length: columns * rows }, () => ({
      background: colors[(base + 1 + draw(3)) % 4],
      borderRadius: radius,
      transform: 'rotate(' + draw(4) * 90 + 'deg)',
    })),
  }
}
const art = pattern(props.index)
</script>

<template>
  <div class="study-pattern" aria-hidden="true" :style="{ background: art.background, '--columns': art.columns, '--rows': art.rows }" >
    <i v-for="(cell, n) in art.cells" :key="n" :style="cell"></i>
  </div>
</template>

<style scoped>
.study-pattern {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
  overflow: hidden;
}
.study-pattern i { aspect-ratio: 1; width: 100%; align-self: center; }
</style>
