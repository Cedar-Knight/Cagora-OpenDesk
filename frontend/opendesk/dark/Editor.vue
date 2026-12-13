<script setup>
import {ref,onMounted,onBeforeUnmount,nextTick,watch} from 'vue'
import icons from './icons'
import {cleanMarkup} from './Rich'
const props=defineProps({initial:String,reply:Boolean})
const emit=defineEmits(['publish'])
const title=ref(props.initial),subtitle=ref(''),titleBox=ref(),body=ref(),upload=ref()
const error=ref(''),status=ref(''),active=ref([]),pending=ref(false),sent=ref(false),empty=ref(true)
const linkBox=ref(),link=ref(''),linkInput=ref()
const draftKey='draft:'+location.hash
const tools=['undo','redo','bold','italic','code','palette','highlighter','link','image','quote','list','align-left']
const labels={undo:'Undo',redo:'Redo',bold:'Bold',italic:'Italic',code:'Code block',palette:'Purple text',highlighter:'Highlight',link:'Insert link',image:'Attach image',quote:'Quote',list:'Bullet list','align-left':'Align left'}
const marks=['bold','italic','code','palette','highlighter','quote','list']
let range,timer
function track(){
  const selection=window.getSelection()
  if(!selection?.rangeCount||!body.value?.contains(selection.anchorNode)||!body.value.contains(selection.focusNode))return
  range=selection.getRangeAt(0).cloneRange()
  const format=document.queryCommandValue('formatBlock').toLowerCase()
  const flags={bold:document.queryCommandState('bold'),italic:document.queryCommandState('italic'),
    list:document.queryCommandState('insertUnorderedList'),quote:format==='blockquote',code:format==='pre',
    highlighter:document.queryCommandValue('hiliteColor')==='rgb(84, 56, 122)',
    palette:document.queryCommandValue('foreColor')==='rgb(196, 166, 255)'}
  active.value=marks.filter(key=>flags[key])
}
function restore(){
  const selected=range
  body.value.focus()
  if(selected&&body.value.contains(selected.commonAncestorContainer)){
    const caret=window.getSelection()
    caret.removeAllRanges()
    caret.addRange(selected)
  }
}
function command(name,arg){
  document.execCommand(name,false,arg)
  track()
  edit()
}
function format(key){
  restore()
  if(key==='image'){upload.value.click();return}
  if(key==='link'){
    link.value=''
    linkBox.value.showModal()
    linkInput.value.focus()
    return
  }
  const toggle=active.value.includes(key)
  const actions={code:['formatBlock',toggle?'div':'pre'],palette:['foreColor',toggle?'#f4f3f6':'#c4a6ff'],
    highlighter:['hiliteColor',toggle?'transparent':'#54387a'],quote:['formatBlock',toggle?'div':'blockquote'],
    list:['insertUnorderedList'],'align-left':['justifyLeft']}
  const [name,value]=actions[key]||[key]
  command(name,value)
}
function addLink(){
  const url=link.value.trim()
  if(!/^https?:\/\//i.test(url))return
  linkBox.value.close()
  restore()
  if(window.getSelection().isCollapsed){
    const a=document.createElement('a')
    a.href=url;a.textContent=url
    command('insertHTML',a.outerHTML)
  }else command('createLink',url)
}
function addImage(){
  const file=upload.value.files[0]
  upload.value.value=''
  if(!file)return
  if(file.size>500000||!/^image\/(png|jpeg|webp)$/.test(file.type)){error.value='Choose a PNG, JPEG or WebP under 500 KB.';return}
  pending.value=true
  const reader=new FileReader()
  reader.onerror=()=>{error.value='Could not read this image.';pending.value=false}
  reader.onload=()=>{
    pending.value=false
    if(!body.value||sent.value)return
    restore()
    command('insertImage',reader.result)
  }
  reader.readAsDataURL(file)
}
function checkEmpty(){
  empty.value=!body.value.textContent&&!body.value.querySelector('img,br+br,li,pre,blockquote')
}
function edit(){
  checkEmpty()
  error.value='';status.value=''
  clearTimeout(timer)
  timer=setTimeout(saveDraft,450)
}
function saveDraft(){
  if(sent.value||!body.value)return
  clearTimeout(timer)
  const rich=body.value.innerHTML
  try{
    if(title.value===props.initial&&!subtitle.value&&!body.value.textContent.trim()&&!body.value.querySelector('img')){
      sessionStorage.removeItem(draftKey)
      return
    }
    sessionStorage.setItem(draftKey,JSON.stringify({title:title.value,subtitle:subtitle.value,rich}))
    status.value='Draft saved'
  }catch{error.value='This tab could not save the draft.'}
}
function submit(event){
  if(sent.value||pending.value||event?.isComposing||linkBox.value?.open)return
  event?.preventDefault()
  const text=body.value.innerText.trim()
  if(props.reply?!text&&!body.value.querySelector('img'):!title.value.trim()){
    error.value=props.reply?'Write a response first.':'Add a question first.'
    return
  }
  emit('publish',{title:title.value.trim(),body:text,subtitle:subtitle.value.trim(),rich:body.value.innerHTML},()=>{
    sent.value=true
    try{sessionStorage.removeItem(draftKey)}catch{/* No session storage. */}
  })
}
function resizeTitle(){
  const box=titleBox.value
  if(!box)return
  box.style.height='auto'
  box.style.height=box.scrollHeight+'px'
}
watch(title,resizeTitle,{flush:'post'})
onMounted(()=>{
  try{
    const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')
    if(draft){
      title.value=draft.title??props.initial
      subtitle.value=draft.subtitle||''
      if(draft.rich)body.value.replaceChildren(cleanMarkup(draft.rich))
      else body.value.textContent=draft.text||''
      status.value='Draft restored'
    }
  }catch{error.value='Could not restore this draft.'}
  checkEmpty()
  nextTick(resizeTitle)
  document.fonts.ready.then(resizeTitle)
  document.addEventListener('selectionchange',track)
  window.addEventListener('resize',resizeTitle)
  window.addEventListener('pagehide',saveDraft)
})
onBeforeUnmount(()=>{
  clearTimeout(timer)
  saveDraft()
  window.removeEventListener('pagehide',saveDraft)
  window.removeEventListener('resize',resizeTitle)
  document.removeEventListener('selectionchange',track)
})
</script>

<template>
<div class="editor" @keydown.ctrl.enter="submit" @keydown.meta.enter="submit">
  <template v-if="!reply">
    <textarea ref="titleBox" class="title" rows="1" placeholder="Title" aria-label="Question" v-model="title" @input="edit"></textarea>
    <input placeholder="Subtitle" aria-label="Subtitle" v-model="subtitle" @input="edit">
  </template>
  <div class="person"><img class="avatar" src="/art/2.png" alt="">Alex Zhou</div>
  <div class="tools" role="group" aria-label="Format text">
    <button v-for="key in tools" type="button" :key="key" :aria-label="labels[key]" :title="labels[key]"
      :aria-pressed="marks.includes(key)?active.includes(key):undefined" @mousedown.prevent @click="format(key)" v-html="icons[key]"></button>
  </div>
  <input type="file" hidden accept="image/png,image/jpeg,image/webp" ref="upload" @change="addImage">
  <div class="paper" ref="body" role="textbox" aria-label="Body" aria-multiline="true" contenteditable="true"
    @input="edit" @drop.prevent @paste.prevent="e=>command('insertText',e.clipboardData.getData('text/plain'))"
    :data-tip="empty?(reply?'Write your response…':'Write your question…'):undefined"></div>
  <footer>
    <small role="status" :class="{error}">{{error||status||(!reply?'No match found. Ask the community.':'')}}</small>
    <button class="primary" :disabled="sent||pending" @click="submit">Publish</button>
  </footer>
  <dialog ref="linkBox" class="link-dialog" aria-label="Insert a link">
    <form @submit.prevent="addLink">
      <label>Link URL<input type="url" ref="linkInput" required pattern="https?://.+" placeholder="https://" v-model="link"></label>
      <button type="button" @click="linkBox.close()">Cancel</button>
      <button class="primary">Insert link</button>
    </form>
  </dialog>
</div>
</template>
