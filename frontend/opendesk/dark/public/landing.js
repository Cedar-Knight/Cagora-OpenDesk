// Only the excerpt and attribution depend on the discussion. The illustration
// and timeline never inspect a title, subject, or answer text.
function renderDiscussion({post,reply,reader,label}, {members,descriptions}) {
  const discussion=document.querySelector('.discussion')
  const find=selector=>discussion.querySelector(selector)
  const authors={asker:post.author,writer:reply?.author??post.author,reader}
  for(const el of document.querySelectorAll('[data-person]')){
    const id=authors[el.dataset.person]
    const avatar=el.querySelector('img')
    const person=members[id]
    el.querySelector('span').textContent=person?.[0]||'Community member'
    avatar.onerror=()=>{avatar.hidden=true}
    avatar.hidden=!person
    if(person)avatar.src='./art/'+id+'.png'
  }
  const set=(selector,text)=>{
    const node=find(selector)
    node.textContent=text||''
    node.hidden=!text
  }
  set('h3',post.title)
  set('.question p',post.body)
  set('.reply p',reply?.body)
  find('.reply').hidden=!reply
  find('.photos').replaceChildren(...(post.images||[]).slice(0,3).map(id=>{
    const photo=new Image()
    photo.alt=descriptions[id]||''
    photo.src='./art/'+id+'.png'
    return photo
  }))
  document.querySelector('.leaf').textContent=label||(reply?'Saved answer':'Saved post')
  document.querySelector('.network [data-person="asker"]').hidden=!reply
  document.querySelector('.network [data-person="writer"] small').textContent=reply?'Answered':'Posted'
  document.querySelector('.network [data-person="reader"] small').textContent=reply?'Found it later':'Read it later'
}

function selectDiscussion(data) {
  const id=new URLSearchParams(location.search).get('post')
  const post=data.records[id]
  if(post && post.parent===null) {
    const reply=Object.values(data.records).find(r=>r.parent===post.id)
    const reader=[35,6,40].find(id=>id!==post.author&&id!==reply?.author)
    return {post,reply,reader}
  }
  return {
    post:{author:6,title:'What makes an answer helpful?',body:'How do you decide which steps to include?'},
    reply:{author:2,body:'I start with the part that confused me. My friends often get stuck there too.'},
    reader:35
  }
}

renderDiscussion(selectDiscussion(landingPosts),landingPosts);

(() => {
  const pages=[...document.querySelectorAll('main > section')]
  let current=0
  function show(index) {
    if(index===current)return
    document.body.style.setProperty('--shift',index>current?'12px':'-12px')
    pages[current].classList.remove('shown')
    current=index
    pages[current].classList.add('shown')
    document.body.dataset.page=current
    illustrations.play()
  }
  function sync() {
    const nearest=pages.reduce((a,b) =>
      Math.abs(b.getBoundingClientRect().top)<Math.abs(a.getBoundingClientRect().top)?b:a)
    show(pages.indexOf(nearest))
  }
  document.body.dataset.page=current
  sync()
  function advance(sign) {
    const next=Math.min(pages.length-1,Math.max(0,current+sign))
    if(next===current)return
    pages[next].scrollIntoView({behavior:'instant'})
    show(next)
  }
  // Native snap can bounce a short swipe back to its origin. Use distance, not
  // end velocity, and leave pinch zoom and panning a zoomed page to the browser.
  let startTouch=null
  const viewport=window.visualViewport
  function syncZoom(){
    document.documentElement.style.touchAction=viewport?.scale>1?'auto':'pan-x pinch-zoom'
  }
  syncZoom()
  viewport?.addEventListener('resize',syncZoom)
  window.addEventListener('touchstart',event=>{
    startTouch=event.touches.length===1&&!(viewport?.scale>1)?event.touches[0]:null
  },{passive:true})
  window.addEventListener('touchcancel',()=>{startTouch=null})
  window.addEventListener('touchend',event=>{
    const start=startTouch
    startTouch=null
    if(!start||event.touches.length||viewport?.scale>1)return
    const end=event.changedTouches[0]
    const dy=start.clientY-end.clientY
    if(Math.abs(dy)>=44&&Math.abs(dy)>Math.abs(start.clientX-end.clientX))advance(Math.sign(dy))
  },{passive:true})
  // A trackpad's trailing deltas belong to the same wheel gesture
  // even after the short transition has ended.
  let lastWheel=-Infinity, lastStep=-Infinity, direction=0, distance=0
  window.addEventListener('wheel', event => {
    if(event.ctrlKey || Math.abs(event.deltaX)>=Math.abs(event.deltaY))return
    event.preventDefault()
    const now=performance.now()
    const sign=Math.sign(event.deltaY)
    const reversed=sign!==direction
    const idle=now-lastWheel>145
    lastWheel=now
    if(reversed || idle)distance=0
    direction=sign
    if(!reversed && (!idle && distance===Infinity || now-lastStep<240))return
    distance+=Math.abs(event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1)
    if(distance<8)return
    distance=Infinity
    lastStep=now
    advance(sign)
  },{passive:false})
  window.addEventListener('scroll',sync,{passive:true})
  let resizeTimer
  window.addEventListener('resize',()=>{
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(()=>{
      pages[current].scrollIntoView({behavior:'instant'})
      illustrations.resize()
    },120)
  })
})()
