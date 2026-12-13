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
      for(const el of document.querySelectorAll('button,input:not([type=hidden]),textarea,a,.editor,aside,.pop,.heat,.sheet,.by,.bookdemo,#six')){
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
