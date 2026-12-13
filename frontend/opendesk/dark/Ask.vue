<script setup>
import {computed,nextTick,ref,watch} from 'vue'
import {matchQuestion,normalize} from './data'
import icons from './icons'
const props=defineProps({history:Array,questions:Array,open:Boolean})
const query=defineModel({type:String,default:''})
const emit=defineEmits(['ask','show','dismiss','remove','open-post'])
const input=ref(),picked=ref(-1)
const options=computed(()=>{
  const text=normalize(query.value)
  const items=[]
  const seen=new Set()
  function add(value,kind,id){
    const normal=normalize(value)
    const key=kind==='post'?'post-'+id:normal
    if(!normal||seen.has(key))return
    items.push({value,kind,id,key})
    seen.add(key)
  }
  if(text.length>=2){
    const match=matchQuestion(text)
    if(match)add(match.title,'answer')
    for(const post of props.questions){
      if(post.id===match?.source||normalize(post.title).includes(text))add(post.title,'post',post.id)
    }
  }
  for(const item of props.history) if(normalize(item).includes(text)) add(item,'history')
  return items.slice(0,8)
})
const visible=computed(()=>props.open && options.value.length>0)
watch([query,()=>props.open,options],()=>{picked.value=-1})
function focus(select=true){
  input.value?.focus()
  if(select) input.value?.select()
  emit('show')
}
defineExpose({focus})
function submit(value,postId){
  const clean=value.trim()
  if(!clean){focus(false);return}
  picked.value=-1
  emit('dismiss')
  input.value.blur()
  if(postId!=null)emit('open-post',postId,query.value.trim())
  else emit('ask',clean)
}
function onKey(event){
  if(event.isComposing||event.keyCode===229)return
  if(event.key==='Escape'){event.stopPropagation();emit('dismiss');input.value.select();return}
  if(event.key==='Enter'){
    event.preventDefault()
    const selected=visible.value&&options.value[picked.value]
    submit(selected?.value??query.value,selected?.id)
  }
  if(!['ArrowDown','ArrowUp'].includes(event.key))return
  event.preventDefault()
  const step=event.key==='ArrowDown'?1:-1
  emit('show')
  nextTick(()=>{
    const n=options.value.length
    if(!n)return
    picked.value=picked.value<0 ? (step>0?0:n-1) : (picked.value+step+n)%n
    document.getElementById('suggestion-'+picked.value)?.scrollIntoView({block:'nearest'})
  })
}
function clear(){query.value='';focus(false)}
function dismissOutside(e){if(!e.currentTarget.contains(e.relatedTarget))emit('dismiss')}
</script>
<template>
<form class="ask" role="search" @submit.prevent="submit(query)" @focusout="dismissOutside">
  <input ref="input" v-model="query" placeholder="Ask..." aria-label="Ask" autocomplete="off" enterkeyhint="search"
    role="combobox" aria-autocomplete="list" :aria-expanded="visible" :aria-controls="visible?'matches':undefined"
    :aria-activedescendant="visible&&picked>=0?'suggestion-'+picked:undefined"
    @focus="$emit('show')" @click="$emit('show')" @input="$emit('show')" @keydown="onKey">
  <button v-if="query" class="clear icon" type="button" aria-label="Clear question" @click="clear" v-html="icons.x"></button>
  <button aria-label="Search" class="icon"><img src="/art/21.svg" alt=""></button>
  <Transition name="drop">
    <div class="pop history" v-if="visible" id="matches" role="listbox" aria-label="Recent and matching questions" @mousedown.prevent>
      <div v-for="({value,kind,id,key},i) in options" :key="key" class="option" :class="{selected:picked===i}">
        <button type="button" role="option" :id="'suggestion-'+i" :aria-selected="picked===i" :data-kind="kind" @click="submit(value,id)">
          <span v-html="icons[kind==='history'?'history':kind==='answer'?'search':'circle-question-mark']"></span>
          <span class="suggestion">{{value}}</span>
          <small v-if="kind!=='history'">{{kind==='answer'?'Answer':'Post'}}</small>
        </button>
        <button v-if="kind==='history'" type="button" class="remove" :aria-label="'Remove from history: '+value" @click="$emit('remove',value);focus(false)" v-html="icons.x"></button>
      </div>
    </div>
  </Transition>
</form>
</template>
