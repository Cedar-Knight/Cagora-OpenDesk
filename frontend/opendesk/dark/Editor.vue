<script setup>
import {ref,onMounted,onBeforeUnmount} from 'vue'
import icons from './icons'
const props=defineProps({initial:String,reply:Boolean})
const emit=defineEmits(['publish'])
const title=ref(props.initial),subtitle=ref(''),body=ref(),upload=ref(),error=ref('')
const draftKey='draft:'+location.hash
const tools=['undo','redo','bold','italic','code','palette','highlighter','link','image','quote','list','align-left']
const actions={code:['formatBlock','pre'],palette:['foreColor','#c4a6ff'],highlighter:['hiliteColor','#54387a'],quote:['formatBlock','blockquote'],list:['insertUnorderedList'],'align-left':['justifyLeft']}
function format(key){
  body.value.focus()
  if(key==='image')return upload.value.click()
  if(key==='link'){
    let url=prompt('Link URL')
    if(/^https?:\/\//i.test(url))document.execCommand('createLink',false,url)
    return
  }
  const [command,value]=actions[key]||[key]
  document.execCommand(command,false,value)
}
function addImage(){
  const file=upload.value.files[0]
  if(!file)return
  if(file.size>500000||!/^image\/(png|jpeg|webp)$/.test(file.type)){error.value='Choose a PNG, JPEG or WebP under 500 KB.';return}
  const reader=new FileReader()
  reader.onload=()=>{body.value.focus();document.execCommand('insertImage',false,reader.result)}
  reader.readAsDataURL(file)
}
let sent=false
function submit(){
  const text=body.value.innerText.trim()
  if(props.reply?!text&&!body.value.querySelector('img'):!title.value.trim()){
    error.value=props.reply?'Write a response first.':'Add a question first.';return
  }
  emit('publish',{title:title.value.trim(),body:text,subtitle:subtitle.value,rich:body.value.innerHTML},()=>{
    sent=true;sessionStorage.removeItem(draftKey)
  })
}
onMounted(()=>{
  const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')
  if(draft){title.value=draft.title;subtitle.value=draft.subtitle;body.value.textContent=draft.text}
})
onBeforeUnmount(()=>{
  if(!sent)sessionStorage.setItem(draftKey,JSON.stringify({title:title.value,subtitle:subtitle.value,text:body.value.innerText}))
})
</script>
<template>
<div class="editor" @keydown.ctrl.enter="submit">
  <template v-if="!reply">
    <input class="title" placeholder="Title" aria-label="Question" v-model="title">
    <input placeholder="Subtitle" v-model="subtitle">
  </template>
  <div class="person"><img class="avatar" src="/art/2.png" alt="">Alex Zhou</div>
  <div class="tools"><button v-for="key in tools" type="button" :key="key" :aria-label="key" :title="key" @mousedown.prevent @click="format(key)" v-html="icons[key]"></button></div>
  <input type="file" hidden accept="image/png,image/jpeg,image/webp" ref="upload" @change="addImage">
  <div class="paper" ref="body" role="textbox" aria-label="Body" contenteditable="true" @drop.prevent @paste.prevent="e=>e.target.ownerDocument.execCommand('insertText',false,e.clipboardData.getData('text/plain'))" :data-tip="reply?'Write your response…':'Write your question…'"></div>
  <footer><small role="status">{{error}}</small><button class="primary" @click="submit">Publish</button></footer>
</div>
</template>
