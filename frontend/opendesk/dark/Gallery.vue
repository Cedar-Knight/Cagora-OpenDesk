<script setup>
import {ref,computed,onBeforeUnmount} from 'vue'
import {descriptions} from './data'
import icons from './icons'
const modal=ref(),index=ref(0),photos=ref([]),zoom=ref(false),frame=ref()
const current=computed(()=>photos.value[index.value])
const src=computed(()=>typeof current.value==='number'?'./art/'+current.value+'.png':current.value)
const alt=computed(()=>typeof current.value==='number'?descriptions[current.value]:'Attached image')
let start=null
function open(items,i){
  photos.value=items
  index.value=i
  zoom.value=false
  modal.value.showModal()
}
function close(){modal.value?.close()}
function move(step){
  if(photos.value.length<2)return
  zoom.value=false
  index.value=(index.value+step+photos.value.length)%photos.value.length
}
function touch(e){start=e.touches.length===1?e.touches[0]:null}
function swipe(e){
  if(!start||zoom.value)return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1)
  start=null
}
function toggle(){
  zoom.value=!zoom.value
  if(zoom.value)requestAnimationFrame(()=>{
    const box=frame.value
    if(box)box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2)
  })
}
onBeforeUnmount(close)
defineExpose({open,close})
</script>
<template>
  <dialog ref="modal" class="lightbox" aria-label="Photograph" @click.self="close"
    @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
    <button aria-label="Close photograph" class="icon close" @click="close" v-html="icons.x"></button>
    <div v-if="current" class="stage" :class="{zoom}" ref="frame" @click.self="close"
      @touchstart.passive="touch" @touchend.passive="swipe">
      <button :key="index" class="photo-view" :aria-label="zoom?'Zoom out':'Zoom in'" @click="toggle">
        <img :src="src" :alt="alt">
      </button>
    </div>
    <div class="gallery-bar" v-if="photos.length>1">
      <button class="icon" @click="move(-1)" aria-label="Previous photograph" v-html="icons['arrow-left']"></button>
      <span aria-live="polite">{{index+1}} / {{photos.length}}</span>
      <button class="icon next" @click="move(1)" aria-label="Next photograph" v-html="icons['arrow-left']"></button>
    </div>
  </dialog>
</template>
