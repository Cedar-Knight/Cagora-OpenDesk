<script setup>
import {computed,shallowRef} from 'vue'
import Rich from './Rich'
import {descriptions,members,photoSizes} from './data'

const props=defineProps({post:Object,detail:Boolean,vote:Number,quote:Boolean,query:String,preview:Boolean})
const emit=defineEmits(['open','vote','photo','respond','profile'])
const person=computed(()=>members[props.post.author])
const destination=computed(()=>{
  const p=props.post
  if(p.quotes)return 'ask/'+encodeURIComponent(p.title)
  if(props.quote)return 'post/'+p.parent+'/'+encodeURIComponent(props.query)+'/'+p.id
  return 'post/'+p.id
})
const pulse=shallowRef(null)
function choose(n,event){
  pulse.value?.cancel()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    pulse.value=event.currentTarget.querySelector('img').animate(
      [{transform:'scale(1)'},{transform:'translateY(-2px) scale(1.25) rotate(-9deg)',offset:.38},{transform:'scale(1)'}],
      {duration:300,easing:'cubic-bezier(.22,.8,.26,1)'})
  emit('vote',props.post.id,n)
}
function open(event){
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return
  const target=event.target.closest('a,button')
  if(target?.matches('.person')){
    event.preventDefault()
    emit('profile',props.post.author)
  }else if(!props.detail&&(!target||target.matches('a.content'))){
    event.preventDefault()
    if(!getSelection().toString())emit('open',destination.value,props.quote?props.post.id:null)
  }
}
</script>

<template>
  <article :class="{detail,quotation:quote}" :data-post="post.id" @click="open">
    <a class="person" :href="'#/profile/'+post.author">
      <img class="avatar" :src="'./art/'+post.author+'.png'" alt="">
      {{person[0]}} <small>{{post.time}}</small>
    </a>
    <div class="words">
      <component :is="detail?'div':'a'" v-if="post.title||post.body||post.rich" class="content"
        :href="detail?undefined:'#/'+destination" :aria-label="!detail&&post.rich&&!post.title?'Response by '+person[0]:undefined">
        <h2 v-if="post.title">{{post.title}}</h2>
        <p v-if="post.subtitle">{{post.subtitle}}</p>
        <p v-if="post.body&&!post.rich">{{detail&&post.full || post.body}}</p>
      </component>
      <Rich v-if="post.rich" :html="post.rich" @photo="(items,i)=>emit('photo',items,i)"/>
      <div v-if="post.images?.length" class="photos" :class="{strip:post.images.length>1}">
        <button v-for="(photo,i) in post.images" :key="photo" @click="emit('photo',post.images,i)" :aria-label="'Enlarge image '+(i+1)+' of '+post.images.length">
          <img :src="'./art/'+photo+'.png'" :alt="descriptions[photo]||post.title" :class="'photo'+photo"
            :width="photoSizes[photo]?.[0]" :height="photoSizes[photo]?.[1]">
        </button>
      </div>
      <div v-if="!preview" class="votes">
        <button aria-label="Upvote" :aria-pressed="vote===1" @click="choose(1,$event)"><img src="/art/9.svg" alt="">{{post.likes+(vote===1?1:0)}}</button>
        <button aria-label="Downvote" :aria-pressed="vote===-1" @click="choose(-1,$event)"><img src="/art/12.svg" alt="">{{vote===-1?'−1':'down'}}</button>
        <button aria-label="Responses" @click="emit('respond',post)"><img src="/art/10.svg" alt="">{{post.count}}</button>
        <a v-if="quote" class="source-link" :href="'#/'+destination" @click.exact.prevent="emit('open',destination,post.id)">Original post <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>
</template>
