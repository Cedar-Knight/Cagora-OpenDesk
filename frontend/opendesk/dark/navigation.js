import {ref,computed,nextTick,onMounted,onBeforeUnmount} from 'vue'

function parts(hash){
  return hash.replace(/^#\/?/,'').split('/').map(segment=>{
    try{return decodeURIComponent(segment)}catch{return ''}
  })
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const makeKey=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
const isEditor=hash=>/^#\/(answer|reply|new)\//.test(hash)

// Each visit owns its own scroll position. Reopening a card is a new visit.
export function useNavigation(onEnter){
  const route=ref(location.hash)
  const fields=computed(()=>parts(route.value))
  const page=computed(()=>fields.value[0]||'home')
  const arg=computed(()=>fields.value[1]||'')
  const context=computed(()=>fields.value[2]||'')
  const writing=computed(()=>isEditor(route.value))
  const scroll=new Map()
  let entry,active,returnFocus,epoch=0
  function remember(){
    if(!entry)return
    const element=document.activeElement
    scroll.set(entry.key,{y:scrollY,focus:element?.closest('[data-post]')?.dataset.post})
    if(scroll.size>100)scroll.delete(scroll.keys().next().value)
  }
  async function enter(next,hash,restore,focusId){
    const serial=++epoch
    const previous=route.value
    entry=next
    const old=restore?scroll.get(next.key):undefined
    const update=async()=>{
      if(serial!==epoch)return
      route.value=hash
      onEnter()
      await nextTick()
      if(serial!==epoch)return
      const anchor=page.value==='post'&&!old?fields.value[3]:undefined
      const target=focusId??old?.focus??anchor
      const card=target!=null?document.querySelector('[data-post="'+CSS.escape(String(target))+'"]'):null
      if((focusId!=null||anchor!=null)&&card){
        card.scrollIntoView({block:'center',behavior:'instant'})
        if(!reduced.matches)card.animate([{background:'#452f68'},{background:'transparent'}],{duration:1150,easing:'ease-out'})
      }else scrollTo({top:old?.y||0,behavior:'instant'})
      if(writing.value)document.querySelector('.paper')?.focus({preventScroll:true})
      else if(page.value!=='search'){
        const dest=card?.querySelector('a.content')||document.querySelector('main')
        dest?.focus({preventScroll:true})
      }
    }
    active?.skipTransition()
    if(previous!==hash && (isEditor(previous)||isEditor(hash)) && !reduced.matches && document.startViewTransition){
      const transition=document.startViewTransition(update)
      active=transition
      transition.ready.catch(()=>{}) // Rapid Back gestures can skip a pending animation.
      transition.finished.finally(()=>{if(active===transition)active=null})
    }else await update()
  }
  function go(path,{replace=false,focusId}={}){
    const hash='#/'+path
    if(hash===route.value&&!replace){
      document.activeElement?.blur()
      scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
      return
    }
    remember()
    const next={key:makeKey(),from:replace?entry?.from:route.value}
    history[replace?'replaceState':'pushState'](next,'',hash)
    enter(next,hash,false,focusId)
  }
  function restore(){
    if(history.state?.key===entry?.key && entry)return
    remember()
    const next=history.state?.key?history.state:{key:makeKey(),from:route.value}
    if(!history.state?.key)history.replaceState(next,'')
    const focusId=returnFocus
    returnFocus=undefined
    enter(next,location.hash,true,focusId)
  }
  function back(fallback='home'){
    if(entry?.from!=null)history.back()
    else go(fallback,{replace:true})
  }
  // A submitted reply takes the reader back to its parent, not to another
  // history entry that shows the same parent a second time.
  function afterReply(path,id){
    if(entry?.from==='#/'+path || entry?.from?.startsWith('#/'+path+'/')){
      returnFocus=id
      history.back()
    }else go(path,{replace:true,focusId:id})
  }
  function start(){
    history.scrollRestoration='manual'
    const first=history.state?.key ? history.state : {key:makeKey()}
    history.replaceState(first,'')
    enter(first,location.hash,false)
    window.addEventListener('popstate',restore)
    window.addEventListener('hashchange',restore)
  }
  onMounted(start)
  onBeforeUnmount(()=>{
    window.removeEventListener('popstate',restore)
    window.removeEventListener('hashchange',restore)
  })
  return {page,arg,context,writing,route,go,back,afterReply}
}
