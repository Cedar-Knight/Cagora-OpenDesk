<script setup>
import { TopRight } from '@element-plus/icons-vue'
import { subjects } from '../api'

defineProps({ selected: String })
const emit = defineEmits(['pick'])
const featured = subjects.filter(subject => subject !== '其他')
const annotations = {
  数学: '一起解题',
  物理: '动手验证',
  英语: '读写练习',
  计算机: '结对编程',
}
</script>

<template>
  <div class="subject-deck" aria-label="按学科快速浏览">
    <button v-for="(subject, index) in featured" :key="subject" type="button"
      class="subject-ticket" :class="'ticket-' + index" :aria-pressed="selected === subject"
      @click="emit('pick', subject)">
      <span class="ticket-photo" aria-hidden="true"></span>
      <span class="ticket-number" aria-hidden="true">0{{ index + 1 }}</span>
      <span class="ticket-foot"><span><small>{{ annotations[subject] }}</small><strong>{{ subject }}</strong></span><TopRight aria-hidden="true" /></span>
    </button>
  </div>
</template>
