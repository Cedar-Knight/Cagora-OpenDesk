<script setup>
import {computed,ref,nextTick,watch,watchPostEffect,onMounted,onBeforeUnmount} from 'vue'
import Ask from './Ask.vue'
import Post from './Post.vue'
import Editor from './Editor.vue'
import Gallery from './Gallery.vue'
import {members,matchQuestion} from './data'
import {useCommunity} from './community'
import {useNavigation} from './navigation'
import colors from './heat'
import icons from './icons'

const query=ref(''),popup=ref(''),search=ref(),gallery=ref(),guest=ref(),menu=ref()
const preview=ref(false),notice=ref(''),noticeTimer=ref()
function toast(text){
  clearTimeout(noticeTimer.value)
  notice.value=text
  noticeTimer.value=setTimeout(()=>notice.value='',2100)
}
const community=useCommunity(toast)
const {state,posts,lists,questions}=community
const {page,arg,context,writing,route,go,back,afterReply}=useNavigation(load)
const wide=matchMedia('(min-width:1200px)')
const expanded=ref(false)
function resetMenu(){
  try{expanded.value=wide.matches&&sessionStorage.getItem('menu')!=='0'}
  catch{expanded.value=wide.matches}
}
resetMenu()
function toggleMenu(){
  popup.value=''
  expanded.value=!expanded.value
  if(wide.matches){
    try{sessionStorage.setItem('menu',+expanded.value)}catch{/* Per-tab preference is optional. */}
  }else if(expanded.value)nextTick(()=>document.querySelector('nav .active,nav button')?.focus())
  else menu.value?.focus()
}
const auth=computed(()=>['login','signup'].includes(page.value))
const profileId=computed(()=>Object.hasOwn(members,arg.value)?+arg.value:2)
const profile=computed(()=>members[profileId.value])
const current=computed(()=>{
  if(page.value==='ask'||page.value==='answer')return posts.value[matchQuestion(arg.value)?.id]
  if(page.value==='post'||page.value==='reply')return posts.value[arg.value]
})
const root=computed(()=>{
  let p=current.value
  const seen=new Set()
  while(p?.parent!=null && !seen.has(p.id)){
    seen.add(p.id)
    p=posts.value[p.parent]
  }
  return p
})
const author=computed(()=>members[current.value?.author])
const responses=computed(()=>current.value?.children.map(id=>posts.value[id])||[])
const quotes=computed(()=>current.value?.quotes?.map(id=>posts.value[id])||[])
const activity=['viewed','asked','liked']
const nav=[['home',13],['library',14],['profile',15],['viewed',16],['asked',18],['liked',17]]
const sidebar=ref()
const selectedNav=computed(()=>page.value==='search'?'home':page.value)
watchPostEffect(()=>{
  const el=sidebar.value
  if(!el)return
  const current=el.querySelector('[data-page="'+CSS.escape(selectedNav.value)+'"]')
  if(current)el.style.setProperty('--selection-y',current.offsetTop+'px')
})
const authorPosts=computed(()=>Object.values(posts.value).filter(p=>p.author===profileId.value))
const inFeed=computed(()=>Object.hasOwn(lists.value,page.value)||page.value==='search')
const gated=computed(()=>!state.signed&&(activity.includes(page.value)||writing.value||page.value==='profile'&&profileId.value===2))
const title=computed(()=>current.value?.title || root.value?.title ||
  ({login:'Log in',signup:'Create account',profile:profile.value[0],home:'Explore',new:'Ask a question',search:'Ask'})[page.value] || page.value)
watch(title,t=>{document.title=t+' · OpenDesk'},{immediate:true})
function allow(){
  if(state.signed)return true
  popup.value=''
  guest.value.showModal()
  return false
}
function navigate(path,options){
  popup.value=''
  if(!wide.matches)expanded.value=false
  go(path,options)
}
function changePopup(p){
  if(!wide.matches)expanded.value=false
  popup.value=popup.value===p?'':p
}
function showSearch(){
  if(!wide.matches)expanded.value=false
  popup.value='history'
}
function ask(q,replace=false){
  const target=community.target(q)
  if(target.startsWith('new/')&&!allow()){
    if(replace)navigate('home',{replace:true})
    return
  }
  if(state.signed)community.remember(q)
  navigate(target,{replace})
}
function openPost(id,q){
  if(state.signed)community.remember(q)
  navigate('post/'+id+'/'+encodeURIComponent(q))
}
function respond(p){
  if(!allow())return
  if(p.quotes){
    const input=p===current.value?arg.value:p.title
    navigate('answer/'+encodeURIComponent(input))
  }else navigate('reply/'+p.id)
}
const actions={
  open:(path,id)=>navigate(path,{focusId:id}),
  vote:(id,n)=>{if(allow())community.vote(id,n)},
  photo:(images,i)=>gallery.value.open(images,i),
  profile:id=>{if(id!==2||allow())navigate('profile/'+id)},
  respond
}
function publish(data,done){
  if(!allow())return
  const parent=current.value?.id??null
  const id=community.publish(data,parent,arg.value)
  if(id==null){toast('Could not save this post. Check browser storage or remove an image.');return}
  done()
  if(parent==null)navigate('post/'+id,{replace:true})
  else afterReply(page.value==='answer'?'ask/'+encodeURIComponent(arg.value):'post/'+parent,id)
}
function closePage(){
  if(page.value==='reply')back('post/'+arg.value)
  else if(page.value==='answer')back('ask/'+encodeURIComponent(arg.value))
  else back()
}
function load(){
  clearTimeout(noticeTimer.value)
  notice.value=''
  popup.value=''
  preview.value=false
  gallery.value?.close()
  guest.value?.close()
  if(!wide.matches)expanded.value=false
  query.value=['ask','answer','new'].includes(page.value)?arg.value:context.value
  if(page.value==='lookup'){
    if(arg.value.trim())ask(arg.value.trim(),true)
    else navigate('search',{replace:true})
    return
  }
  if(gated.value){
    nextTick(allow)
    return
  }
  if(page.value==='post'&&current.value)community.markViewed([current.value.id])
  if(page.value==='ask'&&current.value)community.markViewed(current.value.quotes)
  if(page.value==='search')nextTick(()=>search.value?.focus())
}
function outside(e){
  if(!e.target.closest('.pop,.ask,.account,.bell'))popup.value=''
}
function shortcuts(e){
  if(e.isComposing||document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
    if(popup.value){
      const origin=popup.value==='alerts'?'.bell':popup.value==='account'?'.account':null
      popup.value=''
      if(origin)document.querySelector(origin)?.focus()
    }else if(!wide.matches&&expanded.value)toggleMenu()
    else if(writing.value)closePage()
  }
  if(e.target.closest('input,textarea,[contenteditable]')||e.altKey)return
  if(e.key==='/'&&search.value){e.preventDefault();search.value.focus()}
}
onMounted(()=>{
  window.addEventListener('keydown',shortcuts)
  wide.addEventListener('change',resetMenu)
})
onBeforeUnmount(()=>{
  window.removeEventListener('keydown',shortcuts)
  wide.removeEventListener('change',resetMenu)
  clearTimeout(noticeTimer.value)
})
function sign(){state.signed=true;navigate('home',{replace:true});toast('Local demo · Alex Zhou')}
function dismissGuest(){if(gated.value)navigate('home',{replace:true})}
function logOut(){
  state.signed=false
  navigate('home',{replace:true})
}
</script>

<template>
<div class="shell" :class="{expanded}" @pointerdown="outside" @focusin="outside">
  <header>
    <button v-if="!auth" class="icon" ref="menu" aria-label="Toggle navigation" :aria-expanded="expanded" @click="toggleMenu"><img src="/art/20.svg" alt=""></button>
    <a class="brand" href="./landing.html" aria-label="OpenDesk landing page"><img src="/art/23.svg" alt="">OpenDesk</a>
    <template v-if="!auth">
      <button v-if="current?.parent!=null&&root?.title" class="origin" :title="root.title"
        @click="navigate(root.quotes?'ask/'+encodeURIComponent(root.title):'post/'+root.id)">{{root.title}}</button>
      <Ask v-else ref="search" v-model="query" :history="state.signed?state.queries:[]" :questions="questions"
        :open="popup==='history'" @show="showSearch" @dismiss="popup=''" @ask="ask" @open-post="openPost"
        @remove="q=>state.queries=state.queries.filter(v=>v!==q)"/>
      <button class="bell icon" aria-label="Notifications" :aria-expanded="popup==='alerts'" @click="allow()&&changePopup('alerts')">
        <img src="/art/22.svg" alt=""><i v-if="state.unread&&state.signed"></i>
      </button>
      <button class="account icon" aria-label="Account" :aria-expanded="popup==='account'" @click="state.signed?changePopup('account'):navigate('login')">
        <img v-if="state.signed" class="avatar" src="/art/2.png" alt=""><span v-else class="avatar"></span>
      </button>
      <Transition name="drop">
        <div v-if="popup==='account'" class="pop user">
          <div class="person"><img class="avatar" src="/art/2.png" alt="">Alex Zhou <small>@yuan</small></div>
          <button @click="navigate('profile')">View profile</button>
          <button @click="navigate('login')">Switch account</button>
          <button @click="logOut">Log out</button>
        </div>
        <div v-else-if="popup==='alerts'" class="pop alerts">
          <button @click="state.unread=false;navigate('post/20')"><img src="/art/6.png" alt="" class="avatar"><span>Ethan Okafor answered a question you follow <small>· 5m</small></span></button>
        </div>
      </Transition>
    </template>
  </header>
  <template v-if="!auth">
    <Transition name="fade"><div class="shade" v-if="expanded" @click="toggleMenu"></div></Transition>
    <nav ref="sidebar" :inert="!expanded" aria-label="Main">
      <button v-for="[name,i] in nav" :key="name" :disabled="name==='library'" :title="name==='library'?'Library is not available in this preview':undefined"
        :data-page="name" :class="{active:selectedNav===name}" :aria-current="selectedNav===name?'page':undefined"
        @click="(name==='home'||allow())&&navigate(name)">
        <img :src="'./art/'+i+'.svg'" alt="">{{name}}
      </button>
    </nav>
  </template>
  <main tabindex="-1" :class="{auth,profile:page==='profile'}">
    <div :key="route" class="view" :class="{editing:writing}">
      <form class="login" v-if="auth" @submit.prevent="sign">
        <h1>{{page==='signup'?'Create account':'Log in to OpenDesk'}}</h1>
        <p v-if="page==='signup'">Already have an account? <a href="#/login">Log in</a></p>
        <p v-else>New to OpenDesk? <a href="#/signup">Create account</a></p>
        <label v-if="page==='signup'">Username<input required placeholder="Enter your username"></label>
        <label>Email<input type="email" required placeholder="name@example.com" autocomplete="off"></label>
        <label>Password<input type="password" required placeholder="Enter your password" autocomplete="new-password"></label>
        <button v-if="page==='login'" type="button" class="forgot" @click="toast('Password reset is unavailable in the local preview.')">Forgot password?</button>
        <button class="primary">{{page==='signup'?'Create account':'Log in'}}</button>
        <small>Local demo only · Use sample credentials.</small>
        <a class="return-home" href="#/home">Back to Explore</a>
      </form>
      <button v-else-if="gated" @click="allow">Log in to continue</button>
      <template v-else-if="inFeed">
        <div class="feed">
          <h1 v-if="activity.includes(page)">{{page}}</h1>
          <Post v-for="id in lists[page]||lists.home" :key="id" :post="posts[id]" :vote="state.votes[id]" v-on="actions"/>
          <p v-if="lists[page]?.length===0" class="empty">No posts yet.</p>
        </div>
      </template>
      <template v-else-if="page==='profile'">
        <div class="identity">
          <img :src="'./art/'+(profileId===2?'alex':profileId)+'.png'" alt="">
          <div><h1>{{profile[0]}}</h1>@{{profileId===2?'yuan':profile[0].toLowerCase().replace(' ','')}}<p>{{profile[2]}}</p></div>
        </div>
        <template v-if="profileId===2">
          <h3>Activity <small>Past year</small></h3>
          <div class="heat" role="img" aria-label="Past year of activity"><i v-for="(color,i) in colors" :key="i" :style="{background:color}"></i></div>
          <div class="months"><small v-for="m in ['Jan','Mar','May','Jul','Sep','Nov']" :key="m">{{m}}</small></div>
          <div class="samples" v-for="name in activity" :key="name">
            <h3>{{name}}<a :href="'#/'+name">view all</a></h3>
            <Post v-for="id in lists[name].slice(0,2)" :key="id" :post="posts[id]" :vote="state.votes[id]" v-on="actions"/>
            <p v-if="!lists[name].length" class="empty">No posts yet.</p>
          </div>
        </template>
        <div v-else class="samples">
          <h3>{{profileId===64?'Answers':'Posts'}}</h3>
          <Post v-for="p in authorPosts" :key="p.id" :post="p" :vote="state.votes[p.id]" v-on="actions"/>
        </div>
      </template>
      <template v-else-if="current||page==='new'">
        <aside v-if="author">
          <div class="person"><img class="avatar" :src="'./art/'+current.author+'.png'" alt="">
            <div>{{author[0]}}<small>{{current.author===64?'OpenDesk AI':'Community Member'}}</small></div>
          </div>
          <p>{{author[2]}}</p>
          <small>Focus areas</small>{{author[1]}}
          <button class="primary" @click="actions.profile(current.author)">View profile</button>
        </aside>
        <div v-if="current" class="sheet" :class="{crop:writing,more:preview}">
          <Post :post="current" detail :preview="writing" :vote="state.votes[current.id]" v-on="actions"/>
          <button v-if="writing" class="show" :aria-expanded="preview" @click="preview=!preview">{{preview?'Hide':'Show'}}</button>
          <template v-else>
            <div class="responses">
              <h3>{{quotes.length?'Quotes':'Responses'}} ({{quotes.length||responses.length}})</h3>
              <button @click="respond(current)">Add your response…</button>
            </div>
            <Post v-for="p in quotes" :key="p.id" quote :query="arg" :post="p" :vote="state.votes[p.id]" v-on="actions"/>
            <div v-if="quotes.length&&responses.length" class="responses"><h3>Responses ({{responses.length}})</h3></div>
            <Post v-for="p in responses" :key="p.id" :post="p" :vote="state.votes[p.id]" v-on="actions"/>
          </template>
        </div>
        <div v-if="writing" :class="{drawer:current}">
          <button v-if="current" class="handle" aria-label="Close editor" @click="closePage">
            <svg viewBox="0 0 16 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2 1l6 2 6-2M2 4l6 2 6-2M2 7l6 2 6-2"/></svg>
          </button>
          <Editor :reply="!!current" :initial="current?'':arg" @publish="publish"/>
        </div>
      </template>
      <button v-else @click="navigate('home')">Back to Explore</button>
    </div>

  </main>
  <button class="exit icon" v-if="!auth&&!['home','search'].includes(page)" aria-label="Back" @click="closePage" v-html="icons.x"></button>
  <Gallery ref="gallery"/>
  <dialog ref="guest" aria-labelledby="guest-title" @close="dismissGuest">
    <button class="close" aria-label="Close" @click="guest.close()">×</button>
    <h2 id="guest-title">Log in to continue</h2><p>Log in to use this feature.</p>
    <button class="primary" @click="guest.close();navigate('login')">Log in</button>
    <button @click="guest.close();navigate('signup')">Create account</button>
  </dialog>
  <Transition name="drop"><div class="toast" v-if="notice" role="status">{{notice}}</div></Transition>
</div>
</template>
