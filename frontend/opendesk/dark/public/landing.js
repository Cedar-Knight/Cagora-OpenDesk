(() => {
  const header = document.querySelector('header')
  const form = header.querySelector('form')
  const mobile = header.querySelector('.mobileAsk')
  const input = form.elements.q
  const clear = form.querySelector('.clear')
  const list = form.querySelector('#examples')
  const example = 'Why did a Harvard professor rip a phone book in half?'
  const questions = [example, 'Why don’t denser field lines always mean higher potential?', 'How do you paint afternoon light and shadow?']
  const lookup = q => {
    if(q.trim())location.assign('./index.html#/lookup/'+encodeURIComponent(q.trim()))
    else input.focus()
  }
  document.getElementById('find').addEventListener('click',()=>lookup(example))
  let selected=-1
  function dismiss(){
    list.hidden=true
    input.setAttribute('aria-expanded','false')
    input.removeAttribute('aria-activedescendant')
    selected=-1
  }
  function close(){
    header.classList.remove('searching')
    mobile.setAttribute('aria-expanded','false')
    dismiss()
  }
  function suggest(){
    dismiss()
    const term=input.value.trim().toLowerCase()
    clear.hidden=!input.value
    list.replaceChildren()
    for(const q of questions){
      if(!q.toLowerCase().includes(term))continue
      const option=document.createElement('button')
      option.type='button'
      option.id='example-'+list.children.length
      option.tabIndex=-1
      option.setAttribute('role','option')
      const icon=new Image()
      icon.src='./art/21.svg'
      icon.alt=''
      option.append(icon,document.createTextNode(q))
      option.addEventListener('click',()=>lookup(q))
      list.append(option)
    }
    if(!list.children.length)return
    list.hidden=false
    input.setAttribute('aria-expanded','true')
  }
  function show(){
    header.classList.add('searching')
    mobile.setAttribute('aria-expanded','true')
    input.focus()
    input.select()
    suggest()
  }
  mobile.addEventListener('click',()=>header.classList.contains('searching')?close():show())
  input.addEventListener('focus',suggest)
  input.addEventListener('click',suggest)
  input.addEventListener('input',suggest)
  clear.addEventListener('click',()=>{input.value='';show()})
  list.addEventListener('mousedown',e=>e.preventDefault())
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Enter'&&selected!==-1){
      e.preventDefault()
      list.children[selected].click()
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    if(list.hidden)suggest()
    const total=list.children.length
    if(!total)return
    const step=e.key==='ArrowDown'?1:-1
    selected=selected===-1?(step>0?0:total-1):(selected+step+total)%total
    Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-selected',i===selected))
    input.setAttribute('aria-activedescendant',list.children[selected].id)
    list.children[selected].scrollIntoView({block:'nearest'})
  })
  form.addEventListener('submit',e=>{e.preventDefault();lookup(input.value)})
  for(const name of ['focusin','pointerdown'])document.addEventListener(name,e=>{
    if(!e.target.closest('.askbar,.mobileAsk'))close()
  })
  window.addEventListener('pageshow',close)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    if(e.key==='Escape'){
      close()
      if(mobile.offsetWidth)mobile.focus()
      else input.blur()
    }
    if(e.target.closest('input,textarea,button'))return
    if(e.key==='/'){e.preventDefault();show()}
  })

  const stars=document.querySelector('#stars')
  const steps=Array.from(stars.querySelectorAll('.steps button'))
  const lockers=Array.from(stars.querySelectorAll('#six i'))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const hints=['Eight lockers','Lockers 5 to 8 remain','Lockers 5 and 6 remain','The key is in locker 6']
  let timers=[]
  function step(n){
    const [first,last]=[[1,8],[5,8],[5,6],[6,6]][n]
    lockers.forEach((item,i)=>{
      item.classList.toggle('out',i+1<first||i+1>last)
      item.classList.toggle('found',n===3&&i===5)
    })
    steps.forEach((el,i)=>{
      el.classList.toggle('passed',i<n)
      el.setAttribute('aria-pressed',i===n-1)
    })
    stars.querySelector('#six').setAttribute('aria-label',hints[n])
  }
  function stop(){timers.forEach(clearTimeout);timers=[]}
  function play(replay){
    stop()
    if(motion.matches){step(3);return}
    step(0)
    timers=steps.map((_,i)=>setTimeout(()=>step(i+1),(replay?400:1300)+i*1050))
  }
  steps.forEach((el,i)=>el.addEventListener('click',()=>{stop();step(i+1)}))
  document.querySelector('#replay').addEventListener('click',()=>play(true))
  function onChapter(){
    if(stars.classList.contains('shown'))play(false)
    else stop()
  }
  new MutationObserver(onChapter).observe(stars,{attributes:true,attributeFilter:['class']})
  motion.addEventListener('change',onChapter)
  onChapter()
})()
