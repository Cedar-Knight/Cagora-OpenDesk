// Verify the built preview. An optional output directory captures all 120 views.
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

const landing=process.env.DARK_BASE_URL||pathToFileURL(path.join(__dirname,'dist','landing.html')).href
const output=process.argv[2]
if(output)mkdirSync(output,{recursive:true})
const sizes=[[1440,900],[1280,720],[1024,768],[768,1024],[390,844],[320,568],[1920,1080],[844,390]]
const routes={
  feed:['home','.feed'],
  ask:['ask/Why%20is%20the%20potential%20zero%3F','.quotation'],
  reply:['reply/20','.crop'],
  compose:['new/This%20is%20a%20longer%20question%20to%20see%20if%20it%20still%20fits%20in%20the%20title%20area','.title'],
  profile:['profile','.heat'],
  signIn:['login','.login'],
  post:['post/7','.detail .strip'],
  author:['profile/64','.identity'],
  detail:['post/20','.detail[data-post="20"]']
}

async function verifyThreads(page){
  const issues=await page.evaluate(()=>{
    const problems=[]
    const posts=Object.values(landingPosts.records)
    const bounds=sel=>document.querySelector(sel).getBoundingClientRect()
    const check=(post,reply)=>{
      renderDiscussion({post,reply,reader:35},landingPosts)
      const thread=bounds('.discussion'),intro=bounds('#thread .copy')
      const bottom=bounds('footer').top, top=bounds('header').bottom
      if(thread.bottom>bottom || intro.top<top || thread.top<top || thread.right>innerWidth
        || (thread.top<intro.bottom && thread.left<intro.right)){
        problems.push([post.id,thread.top,thread.bottom,top,bottom,intro.bottom])
      }
      if(document.querySelector('.discussion h3').textContent!==post.title)problems.push('title '+post.id)
      if(document.querySelector('.reply p').textContent!==(reply?.body||''))problems.push('reply '+post.id)
    }
    for(const post of posts.filter(p=>p.parent===null))check(post,posts.find(p=>p.parent===post.id))
    const long={id:'long',author:6,title:'Very long '.repeat(30),body:'word'.repeat(240),images:[30,31,32]}
    check(long,{author:2,body:'A long reply. '.repeat(80)})
    check({...long,id:'unanswered',images:[]},null)
    renderDiscussion(selectDiscussion(landingPosts),landingPosts)
    return problems
  })
  assert.deepEqual(issues,[],page.viewportSize().width+' thread layouts '+JSON.stringify(issues))
}

async function verify(browser,[width,height]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  let count=0
  async function inspect(name){
    const findings=await page.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(img=>img.decode()))
      const issues=[]
      for(const strip of document.querySelectorAll('.photos.strip')){
        if(strip.scrollWidth>strip.clientWidth+1)issues.push('clipped photo strip')
      }
      if(document.documentElement.scrollWidth>innerWidth)issues.push('page scrolls horizontally')
      const exempt='nav,.photos.strip,.trace,.sheet.crop,dialog:not([open])'
      for(const el of document.querySelectorAll('button,input:not([type=hidden]),textarea,a,.editor,aside,.pop,.heat,.sheet,.by')){
        if(!el.checkVisibility({opacityProperty:true})||el.closest(exempt))continue
        const r=el.getBoundingClientRect()
        if(!r.width)continue
        const label=el.getAttribute('aria-label')||el.className||el.tagName
        if(r.left < -2 || r.right>innerWidth+2)issues.push('outside viewport '+label)
        if(el.matches('button,a,input,textarea')&&r.top>=0&&r.bottom<=innerHeight){
          const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
          if(!el.contains(top)&&!top?.closest('.pop,header'))issues.push('obstructed '+label)
        }
      }
      const active=document.querySelector('main section.shown')
      if(active){
        const labels=[...document.querySelectorAll('header,footer,.shown h1,.shown h2,.shown p,.shown .author,.shown .person,.shown h3,.shown .tree span')]
        const bounds=labels.map(el=>el.getBoundingClientRect())
        bounds.forEach((r,i)=>{
          const name=labels[i].textContent.slice(0,24)
          if(r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1)issues.push('outside screen '+name)
          for(const b of bounds.slice(i+1)){
            if(Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+1&&Math.min(r.right,b.right)>Math.max(r.left,b.left)+1)issues.push('overlap '+name)
          }
        })
      }
      const publish=document.querySelector('.editor footer .primary')
      if(publish&&publish.getBoundingClientRect().bottom>innerHeight+1)issues.push('publish below viewport')
      return issues
    })
    assert.deepEqual(findings,[],width+' '+name+' '+findings.join(', '))
    if(output)await page.screenshot({path:path.join(output,width+'-'+name+'.png')})
    count++
  }
  try{
    await page.goto(landing)
    for(const name of ['home','thread','saved','stars']){
      await page.locator('#'+name).evaluate(e=>e.scrollIntoView({behavior:'instant'}))
      await page.waitForSelector('#'+name+'.shown')
      if(name==='saved')await page.waitForSelector('#saved .tree.ready')
      await inspect('L'+name)
      if(name==='thread')await verifyThreads(page)
    }
    for(const [name,[route,target]] of Object.entries(routes)){
      await page.goto(new URL('index.html#/'+route,landing).href)
      await page.waitForSelector(target)
      await inspect(name)
      if(name==='feed'){
        await page.locator('.ask input').click()
        await page.waitForSelector('.history')
        await inspect('suggest')
        await page.locator('.account').click()
        await page.waitForSelector('.user')
        // Vue keeps the previous popover mounted during its exit transition.
        await page.waitForSelector('.history',{state:'detached'})
        await inspect('account')
        await page.keyboard.press('Escape')
        await page.waitForSelector('.user',{state:'detached'})
      }
    }
    assert.deepEqual(errors,[])
    return count
  }finally{await page.close()}
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    let count=0
    for(let i=0;i<sizes.length;i+=2){
      const views=await Promise.all(sizes.slice(i,i+2).map(size=>verify(browser,size)))
      for(const n of views)count+=n
    }
    console.log('Passed',count,'views across',sizes.length,'viewport sizes')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
