<script setup>
import { TopRight, User } from '@element-plus/icons-vue'
import { formatDate, statuses } from '../api'
defineProps({ desk: { type: Object, required: true } })
</script>

<template>
  <RouterLink class="desk-card" :data-subject="desk.subject" :to="{ name: 'desk', params: { id: desk.id } }">
    <div class="row card-top">
      <span class="subject">{{ desk.subject }}</span>
      <span :class="['status', desk.status]">{{ statuses[desk.status] }}</span>
    </div>
    <div class="desk-card-main">
      <h3>{{ desk.title }}</h3>
      <p>{{ desk.description }}</p>
    </div>
    <p class="availability" v-if="desk.status === 'recruiting'">{{ desk.memberCount < desk.capacity ? `还差 ${desk.capacity - desk.memberCount} 位搭档` : '成员已满，看看学习目标' }}<span aria-hidden="true"><i v-for="seat in desk.capacity" :key="seat" :class="{ filled: seat <= desk.memberCount }"></i></span></p>
    <div class="card-meta">
      <span class="card-owner"><span class="avatar" aria-hidden="true">{{ desk.ownerName.slice(0, 1) }}</span><span>{{ desk.ownerName }}<time :datetime="desk.createdAt">{{ formatDate(desk.createdAt) }}</time></span></span>
      <span class="card-count" :aria-label="'成员 ' + desk.memberCount + '，上限 ' + desk.capacity"><User aria-hidden="true" /> {{ desk.memberCount }}/{{ desk.capacity }}</span>
      <span class="card-arrow" aria-hidden="true"><TopRight /></span>
    </div>
  </RouterLink>
</template>
