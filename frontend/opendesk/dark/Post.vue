<script setup>
import {computed,ref,watch} from 'vue'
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
const voteRow=ref()
let pulse
watch(()=>props.vote,(next,previous)=>{
  pulse?.cancel()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const direction=next||previous
  const icon=voteRow.value?.querySelector(direction===1?'.up svg':'.down svg')
  if(!icon)return
  const lift=direction===1?-2:2
  pulse=icon.animate(next?[
    {transform:'scale(.86)'},{transform:'translateY('+lift+'px) scale(1.18)',offset:.44},
    {transform:'scale(.97)',offset:.76},{transform:'scale(1)'}
  ]:[{transform:'scale(.88)'},{transform:'scale(1)'}],{duration:next?290:165,easing:'ease-out'})
},{flush:'post'})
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
      <div v-if="!preview" class="votes" ref="voteRow">
        <button class="up" aria-label="Upvote" :aria-pressed="vote===1" @click="emit('vote',post.id,1)">
          <svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.66667 6.66667V14.6667M10 3.92L9.33333 6.66667H13.22C13.427 6.66667 13.6311 6.71486 13.8163 6.80743C14.0014 6.9 14.1625 7.03441 14.2867 7.2C14.4109 7.36559 14.4948 7.55783 14.5318 7.76149C14.5689 7.96514 14.558 8.17462 14.5 8.37333L12.9467 13.7067C12.8659 13.9836 12.6975 14.2269 12.4667 14.4C12.2359 14.5731 11.9552 14.6667 11.6667 14.6667H2.66667C2.31304 14.6667 1.97391 14.5262 1.72386 14.2761C1.47381 14.0261 1.33333 13.687 1.33333 13.3333V8C1.33333 7.64638 1.47381 7.30724 1.72386 7.05719C1.97391 6.80714 2.31304 6.66667 2.66667 6.66667H4.50667C4.75472 6.66653 4.99782 6.59721 5.20864 6.46648C5.41945 6.33575 5.58962 6.14881 5.7 5.92667L8 1.33333C8.31438 1.33723 8.62383 1.41211 8.9052 1.5524C9.18658 1.69268 9.43262 1.89474 9.62494 2.14347C9.81725 2.3922 9.95088 2.68117 10.0158 2.9888C10.0808 3.29643 10.0754 3.61476 10 3.92Z"/></svg>
          {{post.likes+(vote===1?1:0)}}</button>
        <button class="down" aria-label="Downvote" :aria-pressed="vote===-1" @click="emit('vote',post.id,-1)">
          <svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3333 9.33333L11.3333 1.33333M6 12.08L6.66667 9.33333L2.78 9.33333C2.57301 9.33333 2.36886 9.28514 2.18372 9.19257C1.99858 9.1 1.83753 8.96559 1.71333 8.8C1.58914 8.63441 1.5052 8.44217 1.46817 8.23851C1.43115 8.03486 1.44204 7.82538 1.5 7.62667L3.05333 2.29333C3.13411 2.01638 3.30254 1.7731 3.53333 1.6C3.76413 1.4269 4.04484 1.33333 4.33333 1.33333L13.3333 1.33333C13.687 1.33333 14.0261 1.47381 14.2761 1.72386C14.5262 1.97391 14.6667 2.31304 14.6667 2.66667L14.6667 8C14.6667 8.35362 14.5262 8.69276 14.2761 8.94281C14.0261 9.19286 13.687 9.33333 13.3333 9.33333H11.4933C11.2453 9.33347 11.0022 9.40279 10.7914 9.53352C10.5806 9.66425 10.4104 9.85119 10.3 10.0733L8 14.6667C7.68562 14.6628 7.37617 14.5879 7.0948 14.4476C6.81342 14.3073 6.56738 14.1053 6.37506 13.8565C6.18275 13.6078 6.04912 13.3188 5.98418 13.0112C5.91923 12.7036 5.92464 12.3852 6 12.08Z"/></svg>
          {{vote===-1?'−1':'down'}}</button>
        <button aria-label="Responses" @click="emit('respond',post)"><img src="/art/10.svg" alt="">{{post.count}}</button>
        <a v-if="quote" class="source-link" :href="'#/'+destination" @click.exact.prevent="emit('open',destination,post.id)">Original post <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>
</template>
