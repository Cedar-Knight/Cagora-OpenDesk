<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { ArrowDown, TopRight } from '@element-plus/icons-vue'
import { draw } from '../theme.mjs'
import studyPhoto from '../assets/library-jaykumar.jpg'

defineEmits(['explore'])
const zoom = ref(draw('discover/zoom', 100, 120))
const ready = ref(false)
let active = true
onMounted(async () => {
  await document.fonts.ready
  if (active) requestAnimationFrame(() => { ready.value = true })
})
onBeforeUnmount(() => { active = false })
</script>

<template>
  <header class="opening-hero" :class="{ 'is-ready': ready }">
    <div class="opening-kicker"><span>给学习，留一个同桌的位置。</span><span>LEARN BETTER, TOGETHER</span></div>
    <h1 class="opening-word" aria-label="OpenDesk，让学习在这里相遇">
      <span>OPEN</span>
      <span class="opening-window"><img :style="{ transform: 'translateX(-50%) scale(' + zoom / 100 + ')' }" :src="studyPhoto" alt="从上方看，同学们围坐图书馆长桌，使用笔记和电脑学习" fetchpriority="high"><span class="window-label" aria-hidden="true">{{ zoom }}%</span></span>
      <span>DESK</span>
    </h1>
    <label class="photo-control">缩放照片
      <input v-model.number="zoom" type="range" min="100" max="200" :aria-valuetext="zoom + '%'">
    </label>
    <div class="opening-bottom">
      <div class="opening-description"><h2>一个人的计划。<br>一群人的进展。</h2><p>找到正在学同一件事的同学，<br>从一道难题，到一份共同完成的作品。</p></div>
      <span class="opening-rule" aria-hidden="true"></span>
      <div class="opening-actions"><button class="primary-button" @click="$emit('explore')">找到我的同桌 <ArrowDown aria-hidden="true" /></button><RouterLink to="/new">或者，发起一个学习计划 <TopRight aria-hidden="true" /></RouterLink></div>
    </div>
    <div class="opening-footnote"><span>一个目标 · 2–8 位同学 · 一起完成</span><a href="https://unsplash.com/photos/students-studying-together-at-a-long-table-Dg8WzlOE1as" target="_blank" rel="noopener noreferrer">摄影 / Jaykumar Bherwani · Unsplash ↗</a></div>
  </header>
</template>
