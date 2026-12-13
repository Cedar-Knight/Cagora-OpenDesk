import { computed, reactive, watch } from 'vue'
import { answerFor, answers, matchQuestion, normalize, records } from './data'

const KEY = 'opendesk-dark-1'
const examples = [
  "Why don't denser field lines always mean higher potential?",
  'Zero potential, zero field?',
  'How do you paint afternoon light and shadow?'
]
const feed = [0,1,2,3,4,6,7,8,9,10,11,12,5,13]

function readState(){
  const base = {
    votes:{7:1,8:1,10:1}, viewed:[0,3,1,7], mine:[], unread:true,
    signed:true, queries:examples, liked:[10,8,7]
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (!saved || !Array.isArray(saved.mine)) return base
    const {votes,viewed,mine,unread,signed,queries,liked} = saved
    const cleanVotes = votes && typeof votes === 'object' ? votes : base.votes
    return {
      votes:cleanVotes,
      viewed:Array.isArray(viewed) ? viewed : base.viewed,
      mine:mine.filter(p => Number.isSafeInteger(p?.id) && p.id>=100 && p.author===2),
      unread:unread !== false, signed:signed !== false,
      queries:Array.isArray(queries) ? queries.filter(v => typeof v === 'string') : examples,
      liked:Array.isArray(liked) ? liked : Object.keys(cleanVotes).filter(id=>cleanVotes[id]===1).reverse()
    }
  } catch { return base }
}

export function useCommunity(notify) {
  const state = reactive(readState())
  const posts = computed(()=>{
    const index = Object.create(null)
    for (const row of [...Object.values(records), ...answers.map(a=>answerFor('a'+a[1])), ...state.mine]){
      index[row.id] = {...row, children:[], count:0}
    }
    // Each count matches a list the visitor can actually open.
    for (const row of [...state.mine,...Object.values(records)]){
      if (row.parent!=null && index[row.parent]) index[row.parent].children.push(row.id)
    }
    for(const row of Object.values(index)) row.count=row.children.length+(row.quotes?.length||0)
    return index
  })

  const lists = computed(()=>({
    home:[...state.mine.filter(p=>p.parent==null).map(p=>p.id),...feed],
    viewed:state.viewed.filter(id=>posts.value[id]),
    asked:Object.values(posts.value).filter(p=>p.author===2 && p.parent==null).map(p=>p.id).reverse(),
    liked:state.liked.filter(id=>state.votes[id]===1 && posts.value[id])
  }))
  const questions = computed(()=>lists.value.home.map(id=>posts.value[id]))
  function target(q){
    const text=normalize(q)
    // A user's own question remains reachable even if it mentions a known topic.
    const exact=questions.value.find(p=>normalize(p.title)===text)
    if(exact?.id>=100) return 'post/'+exact.id+'/'+encodeURIComponent(q)
    if(matchQuestion(q)) return 'ask/'+encodeURIComponent(q)
    if(exact) return 'post/'+exact.id+'/'+encodeURIComponent(q)
    return 'new/'+encodeURIComponent(q)
  }
  function remember(q){
    state.queries=[q,...state.queries.filter(s=>normalize(s)!==normalize(q))].slice(0,8)
  }
  function markViewed(ids){
    if(!state.signed) return
    const seen=new Set([...ids,...state.viewed])
    state.viewed=[...seen]
  }
  function vote(id,n){
    const v=state.votes[id]===n ? 0 : n
    state.votes[id]=v
    const key=String(id)
    state.liked=state.liked.filter(i=>String(i)!==key)
    if(v===1) state.liked.unshift(key)
  }

  function publish(data,parent,origin){
    const id=state.mine.reduce((max,item)=>Math.max(item.id+1,max),100)
    const post={...data,id,origin,parent,author:2,time:'now',likes:0}
    const mine=[post,...state.mine]
    // Keep the editor open on a failed write, including quota errors for images.
    try { localStorage.setItem(KEY,JSON.stringify({...state,mine})) }
    catch {return null}
    state.mine=mine
    return id
  }
  watch(state,()=>{
    try {localStorage.setItem(KEY,JSON.stringify(state))}
    catch { notify('Local storage is unavailable. Changes are temporary.') }
  },{deep:true})
  return {state,posts,lists,questions,target,markViewed,vote,publish,remember}
}
