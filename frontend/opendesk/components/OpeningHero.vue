<script setup>
import { ArrowDown } from '@element-plus/icons-vue'
import StudyPattern from './StudyPattern.vue'
import { subjects } from '../api'
import { reelLayout } from './reelLayout.mjs'

const layout = reelLayout(subjects.length)

defineEmits(['explore', 'subject'])
</script>

<template>
  <header class="opening-hero">
    <span class="opening-badge">一个目标 · 2–8 位同学</span>
    <h1>找一个一起学的搭档</h1>
    <p>找到正在学同一件事的同学，从一道难题，到一份共同完成的作品。</p>
    <div class="opening-links">
      <button class="primary-button" @click="$emit('explore')">找到我的同桌 <ArrowDown aria-hidden="true" /></button>
      <RouterLink class="secondary-button" to="/new">发起学习计划</RouterLink>
    </div>
    <div class="opening-arc" role="group" aria-label="按学科查看招募" :style="{ aspectRatio: layout.ratio }">
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath v-for="(card, i) in layout.cards" :id="'reel-' + i" :key="i" clipPathUnits="objectBoundingBox">
            <path :d="card.path" />
          </clipPath>
        </defs>
      </svg>
      <button v-for="(item, i) in subjects" :key="item" :style="layout.cards[i].style"
        @click="$emit('subject', item)">
        <div class="reel-art" :style="{ clipPath: 'url(#reel-' + i + ')' }"><StudyPattern :index="i" /></div>
        <span>{{ item }}</span>
      </button>
    </div>
    <div class="opening-footnote"><span>选择学科，查看正在招募的学习空间</span></div>
  </header>
</template>
