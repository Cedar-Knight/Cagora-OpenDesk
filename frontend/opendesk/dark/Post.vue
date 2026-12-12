<script setup>
import { computed,ref } from 'vue'
import Rich from './Rich'
import {members} from './data'
const props=defineProps({post:Object,detail:Boolean,vote:Number,quote:Boolean})
const emit=defineEmits(['open','vote','photo','respond'])
const person=computed(()=>members[props.post.author])
const pulse=ref(null)
function choose(n,event){
  pulse.value?.cancel()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    pulse.value=event.currentTarget.querySelector('img').animate(
      [{transform:'scale(1)'},{transform:'translateY(-2px) scale(1.25) rotate(-9deg)',offset:.38},{transform:'scale(1)'}],
      {duration:320,easing:'cubic-bezier(.22,.8,.26,1)'})
  emit('vote',props.post.id,n)
}
function open(event){
  if(!props.detail&&!event.target.closest('a,button')&&!getSelection().toString())emit('open',props.post)
}
</script>
<template>
<article :class="{detail}" @click="open">
  <a class="person" :href="'#/profile/'+post.author">
    <img class="avatar" :src="'./art/'+post.author+'.png'" alt="">{{person[0]}} <small>{{post.time}}</small>
  </a>
  <div class="words">
    <component :is="detail?'div':'a'" class="content" :href="detail?undefined:'#/post/'+(quote?post.parent:post.id)" @click.prevent="!detail&&$emit('open',post)">
      <h2 v-if="post.title">{{post.title}}</h2>
      <p v-if="post.subtitle">{{post.subtitle}}</p><p v-if="post.body && !post.rich">{{detail&&post.full || post.body}}</p>
    </component>
    <Rich v-if="post.rich" :html="post.rich"/><div v-if="post.images?.length" class="photos" :class="{strip:post.images.length>1}">
      <button v-for="photo in post.images" :key="photo" @click="$emit('photo',photo)" aria-label="Enlarge image"><img :src="'./art/'+photo+'.png'" :alt="post.title" :class="'photo'+photo"></button>
    </div>
    <div class="votes">
      <button aria-label="Upvote" :aria-pressed="vote===1" @click="choose(1,$event)"><img src="/art/9.svg" alt="">{{post.likes+(vote===1?1:0)}}</button>
      <button aria-label="Downvote" :aria-pressed="vote===-1" @click="choose(-1,$event)"><img src="/art/12.svg" alt="">{{vote===-1?'−1':'down'}}</button>
      <button aria-label="Responses" @click="$emit('respond',post)"><img src="/art/10.svg" alt="">{{post.count}}</button>
    </div>
  </div>
</article>
</template>

