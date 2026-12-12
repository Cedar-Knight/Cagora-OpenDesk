<script setup>
import {computed,ref,reactive,nextTick,watch,onMounted} from 'vue'
import Post from './Post.vue'
import Editor from './Editor.vue'
import {members,records,matchQuestion} from './data'
import colors from './heat'
import icons from './icons'
const key='opendesk-dark-1'
const state=reactive(JSON.parse(localStorage.getItem(key)||'null')||{
  votes:{7:1,8:1,10:1},viewed:[0,3,1,7],mine:[],unread:true,signed:true,
  queries:["Why don't denser field lines always mean higher potential?",'Zero potential, zero field?','How do you paint afternoon light and shadow?']
})
const posts=computed(()=>{
  const index=Object.fromEntries([...Object.values(records),...state.mine].map(p=>[p.id,{...p}]))
  for(const p of state.mine)if(index[p.parent])index[p.parent].count++
  return index
})
const route=ref(location.hash),query=ref(''),popup=ref(''),picked=ref(-1),search=ref()
const wide=matchMedia('(min-width:1200px)')
const expanded=ref(wide.matches&&sessionStorage.getItem('menu')!=='0')
wide.onchange=()=>expanded.value=wide.matches&&sessionStorage.getItem('menu')!=='0'
function toggleMenu(){expanded.value=!expanded.value;if(wide.matches)sessionStorage.setItem('menu',+expanded.value)}
const parts=computed(()=>route.value.slice(2).split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}}))
const page=computed(()=>parts.value[0]||'home'), arg=computed(()=>parts.value[1]||'')
const auth=computed(()=>['login','signup'].includes(page.value))
const profileId=computed(()=>members[arg.value]?+arg.value:2)
const profile=computed(()=>members[profileId.value])
const current=computed(()=>{
  if(page.value==='ask'||page.value==='answer')return matchQuestion(arg.value)
  if(['post','reply'].includes(page.value))return posts.value[arg.value]
})
const root=computed(()=>{
  let p=current.value
  while(p?.parent!=null){
    if(String(p.parent).startsWith('a'))return {title:p.origin,lookup:true}
    p=posts.value[p.parent]
  }
  return p
})
const writing=computed(()=>['new','reply','answer'].includes(page.value))
const author=computed(()=>members[current.value?.author])
const responses=computed(()=>{
  if(!current.value)return []
  const ids=current.value.quotes||[]
  return [...ids.map(i=>posts.value[i]),...Object.values(posts.value).filter(p=>p.parent===current.value.id).sort((a,b)=>Number(b.id>=100)-Number(a.id>=100))]
})
const activity=['viewed','asked','liked']
const lists=computed(()=>({
  home:[...state.mine.filter(p=>p.parent==null).map(p=>p.id),0,1,2,3,4,6,7,8,9,10,11,12,5],
  viewed:state.viewed,
  asked:Object.values(posts.value).filter(p=>p.author===2&&p.parent==null).map(p=>p.id).reverse(),
  liked:Object.keys(state.votes).filter(k=>state.votes[k]===1&&posts.value[k]).reverse()
}))
const suggestions=computed(()=>state.queries.filter(q=>q.toLowerCase().includes(query.value.toLowerCase())))
const nav=[['home',13],['library',14],['profile',15],['viewed',16],['asked',18],['liked',17]]
const preview=ref(false),photo=ref(null),modal=ref(),guest=ref(),notice=ref('')
let timer
function toast(t){notice.value=t;clearTimeout(timer);timer=setTimeout(()=>notice.value='',2400)}
watch(state,()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('Storage full. Changes are temporary.')}},{deep:true})
function allow(){if(state.signed)return true;guest.value.showModal();return false}
function go(path){
  popup.value=''
  if(!wide.matches)expanded.value=false
  if(location.hash==='#/'+path)scrollTo({top:0})
  else location.hash='/'+path
}
function changePopup(p){popup.value=popup.value===p?'':p;picked.value=-1}
function ask(q,replace=false){
  q=q.trim();if(!q)return
  state.queries=[q,...state.queries.filter(x=>x!==q)].slice(0,8)
  const exact=Object.values(posts.value).find(p=>p.title.toLowerCase()===q.toLowerCase())
  const visit=path=>replace?location.replace('#/'+path):go(path)
  if(matchQuestion(q))visit('ask/'+encodeURIComponent(q))
  else if(exact)visit('post/'+exact.id+'/'+encodeURIComponent(q))
  else if(allow())visit('new/'+encodeURIComponent(q))
  else if(replace)visit('home')
}
function choose(step){popup.value='history';const n=suggestions.value.length;picked.value=n?(picked.value+step+n)%n:-1}
function open(p){
  if(current.value?.quotes?.includes(p.id))go('post/'+p.parent+'/'+encodeURIComponent(arg.value))
  else go('post/'+p.id)
}
function respond(p){
  if(!allow())return
  if(p.quotes)go('answer/'+encodeURIComponent(arg.value))
  else go('reply/'+p.id)
}
function vote(id,n){if(allow())state.votes[id]=state.votes[id]===n?0:n}
function enlarge(i){photo.value=i;modal.value.showModal()}
const actions={open,vote,photo:enlarge,respond}
function publish(data,done){
  if(!allow())return
  const parent=current.value?.id??null
  const id=100+state.mine.length
  const post={...data,origin:arg.value,author:2,time:'now',parent,id,likes:0,count:0}
  try{localStorage.setItem(key,JSON.stringify({...state,mine:[post,...state.mine]}))}
  catch{toast('Storage full. Remove an attachment to retry.');return}
  state.mine.unshift(post);done()
  location.replace('#/'+(parent==null?'post/'+id:page.value==='answer'?'ask/'+encodeURIComponent(arg.value):'post/'+parent))
  toast('Published in this browser')
}
const positions=new Map()
let last=route.value
function back(){
  if(history.state?.od)history.back()
  else if(page.value==='reply')go('post/'+arg.value)
  else if(page.value==='answer')go('ask/'+encodeURIComponent(arg.value))
  else go('home')
}
async function load(){
  positions.set(last,scrollY)
  last=route.value=location.hash
  if(!history.state?.od&&route.value!==initial)history.replaceState({od:true},'')
  popup.value='';picked.value=-1;preview.value=false
  if(!wide.matches)expanded.value=false
  query.value=['ask','answer','new'].includes(page.value)?arg.value:parts.value[2]||''
  if(page.value==='post'&&current.value){
    const id=current.value.id;state.viewed=[id,...state.viewed.filter(x=>x!==id)]
  }
  if(page.value==='lookup'){ask(arg.value,true);return}
  if(page.value==='new')toast('No matching answer. Ask the community.')
  await nextTick()
  scrollTo(0,positions.get(last)||0)
  if(page.value==='search'){search.value.focus();popup.value='history'}
  if(writing.value)document.querySelector('.paper')?.focus({preventScroll:true})
}
const initial=route.value
history.scrollRestoration='manual'
onMounted(load)
window.addEventListener('hashchange',()=>{
  const editChange=/^#\/(reply|answer)\//.test(location.hash)||writing.value
  if(!editChange||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){
    load()
    return
  }
  document.startViewTransition(load)
})
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){popup.value='';picked.value=-1;if(!wide.matches)expanded.value=false;search.value?.blur()}
  if(e.key==='/'&&!e.target.closest('input,textarea,[contenteditable]')&&!modal.value.open&&!guest.value.open){e.preventDefault();search.value?.focus()}
})
function sign(){state.signed=true;go('home');toast('Local demo · Alex Zhou')}
</script>
<template>
<div class="shell" :class="{expanded}" @pointerdown="e=>{if(!e.target.closest('.pop,.ask,.account,.bell'))popup=''}">
<header>
  <button v-if="!auth" class="icon" aria-label="Toggle navigation" :aria-expanded="expanded" @click="toggleMenu"><img src="/art/20.svg" alt=""></button>
  <a class="brand" href="./landing.html"><img src="/art/23.svg" alt="">OpenDesk</a>
  <template v-if="!auth">
    <button v-if="current?.parent!=null&&root?.title" class="origin" @click="root.lookup?go('ask/'+encodeURIComponent(root.title)):go('post/'+root.id)">{{root.title}}</button>
    <form v-else class="ask" @submit.prevent="ask(picked>=0?suggestions[picked]||query:query)">
      <input ref="search" v-model="query" placeholder="Ask..." aria-label="Ask" autocomplete="off" @focus="popup='history'" @click="popup='history'" @input="picked=-1;popup='history'" @keydown.down.prevent="choose(1)" @keydown.up.prevent="choose(-1)">
      <button aria-label="Search" class="icon"><img src="/art/21.svg" alt=""></button>
      <Transition name="drop"><div class="pop history" v-if="popup==='history'&&suggestions.length">
        <button type="button" v-for="(q,i) in suggestions" :key="q" :class="{selected:picked===i}" @click="ask(q)"><span v-html="icons.history"></span>{{q}}</button>
      </div></Transition>
    </form>
    <button class="bell icon" aria-label="Notifications" @click="allow()&&changePopup('alerts')"><img src="/art/22.svg" alt=""><i v-if="state.unread&&state.signed"></i></button>
    <button class="account icon" aria-label="Account" @click="state.signed?changePopup('account'):go('login')"><img v-if="state.signed" class="avatar" src="/art/2.png" alt=""><span v-else class="avatar"></span></button>
    <Transition name="drop"><div v-if="popup==='account'" class="pop user">
      <div class="person"><img class="avatar" src="/art/2.png" alt="">Alex Zhou <small>@yuan</small></div>
      <button @click="go('profile')">View profile</button><button @click="go('login')">Switch account</button><button @click="state.signed=false;go('home')">Log out</button>
    </div><div v-else-if="popup==='alerts'" class="pop alerts"><button @click="state.unread=false;go('post/20')">Ethan Okafor answered a question you follow · 5m</button></div></Transition>
  </template>
</header>
<template v-if="!auth">
  <div class="shade" v-if="expanded" @click="toggleMenu"></div>
  <nav :inert="!expanded"><button v-for="[name,i] in nav" :key="name" :disabled="name==='library'" :class="{active:page===name}" @click="(name==='home'||allow())&&go(name)"><img :src="'./art/'+i+'.svg'" alt="">{{name}}</button></nav>
</template>
<main :class="{auth,profile:page==='profile'}">
<div :key="route" class="view" :class="{editing:writing}">
  <form class="login" v-if="auth" @submit.prevent="sign">
    <h1>{{page==='signup'?'Create account':'Log in to OpenDesk'}}</h1>
    <p v-if="page==='signup'">Already have an account? <a href="#/login">Log in</a></p>
    <p v-else>New to OpenDesk? <a href="#/signup">Create account</a></p>
    <label v-if="page==='signup'">Username<input required placeholder="Enter your username"></label>
    <label>Email<input type="email" required placeholder="name@example.com" autocomplete="off"></label>
    <label>Password<input type="password" required placeholder="Enter your password" autocomplete="new-password"></label>
    <button v-if="page==='login'" type="button" class="forgot" @click="toast('Password reset is unavailable in the local preview.')">Forgot password?</button>
    <button class="primary">{{page==='signup'?'Create account':'Log in'}}</button><small>Local demo only · Use sample credentials.</small>
  </form>
  <template v-else-if="lists[page]||page==='search'">
    <div class="feed"><h1 v-if="activity.includes(page)">{{page}}</h1>
      <Post v-for="id in lists[page]||lists.home" :key="id" :post="posts[id]" :vote="state.votes[id]" v-on="actions"/>
      <p v-if="lists[page]?.length===0" class="empty">No posts yet.</p>
    </div>
  </template>
  <template v-else-if="page==='profile'">
    <div class="identity"><img :src="'./art/'+(profileId===2?'alex':profileId)+'.png'" alt=""><div><h1>{{profile[0]}}</h1>@{{profileId===2?'yuan':profile[0].toLowerCase().replace(' ','')}}<p>{{profile[2]}}</p></div></div>
    <template v-if="profileId===2">
      <h3>Activity <small>Past year</small></h3>
      <div class="heat"><i v-for="(color,i) in colors" :key="i" :style="{background:color}"></i></div>
      <div class="months"><small v-for="m in ['Jan','Mar','May','Jul','Sep','Nov']" :key="m">{{m}}</small></div>
      <div class="samples" v-for="name in activity" :key="name"><h3>{{name}}<a :href="'#/'+name">view all</a></h3>
        <Post v-for="id in lists[name].slice(0,2)" :key="id" :post="posts[id]" :vote="state.votes[id]" v-on="actions"/>
      </div>
    </template>
    <template v-else><h3>Posts</h3><Post v-for="p in Object.values(posts).filter(p=>p.author===profileId)" :key="p.id" :post="p" :vote="state.votes[p.id]" v-on="actions"/></template>
  </template>
  <template v-else-if="current||writing">
    <aside v-if="author">
      <div class="person"><img class="avatar" :src="'./art/'+current.author+'.png'" alt=""><div>{{author[0]}}<small>{{current.author===64?'OpenDesk AI':'Community Member'}}</small></div></div>
      <p>{{author[2]}}</p><small>Focus areas</small>{{author[1]}}<button class="primary" @click="go('profile/'+current.author)">View profile</button>
    </aside>
    <div v-if="current" class="sheet" :class="{crop:writing,more:preview}">
      <Post :post="current" detail :vote="state.votes[current.id]" v-on="actions"/>
      <button v-if="writing" class="show" @click="preview=!preview">{{preview?'Hide':'Show'}}</button>
      <template v-else>
        <div class="responses"><h3>{{current.quotes?'Quotes':'Responses'}} ({{responses.length}})</h3><button @click="respond(current)">Add your response…</button></div>
        <Post v-for="p in responses" :key="p.id" :quote="current.quotes?.includes(p.id)" :post="p" :vote="state.votes[p.id]" v-on="actions"/>
      </template>
    </div>
    <button v-if="writing&&current" class="handle" aria-label="Close editor" @click="back">⌄</button>
    <Editor v-if="writing" :reply="!!current" :initial="current?'':arg" @publish="publish"/>
  </template>
  <button v-else @click="go('home')">Back to Explore</button>
  <button class="exit" v-if="!auth&&!['home','search'].includes(page)" aria-label="Back" @click="back" v-html="icons.x"></button>
</div>
</main>
<dialog ref="modal" class="lightbox" @click="modal.close()"><img v-if="photo" :src="'./art/'+photo+'.png'" alt="Expanded photograph"></dialog>
<dialog ref="guest"><button class="close" @click="guest.close()">×</button><h2>Log in to continue</h2><p>Log in to use this feature.</p><button class="primary" @click="guest.close();go('login')">Log in</button><button @click="guest.close();go('signup')">Create account</button></dialog>
<Transition name="drop"><div class="toast" v-if="notice" role="status">{{notice}}</div></Transition>
</div>
</template>

