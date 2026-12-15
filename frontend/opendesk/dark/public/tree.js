// The landing and the saved branch use the same 660-unit drawing and particle palette.
const illustrations = (() => {
  const palette = ['#ffffff','#eae4ff','#cfbcff','#aa90ea','#8969ce','#7253b0']
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const growth = document.querySelector('.growth')
  const trees = [...document.querySelectorAll('.tree')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function random(seed) {
    return () => (seed = seed * 16807 % 2147483647) / 2147483647
  }

  function drawing(canvas, size = canvas.clientWidth) {
    const pixels = Math.min(2200, Math.ceil(size * Math.max(2, devicePixelRatio)))
    canvas.width = canvas.height = pixels
    const ctx = canvas.getContext('2d')
    ctx.scale(pixels / 660, pixels / 660)
    return ctx
  }

  function star(ctx, x, y, radius, strength = 1) {
    const glow = ctx.createRadialGradient(x,y,0,x,y,radius * 8)
    glow.addColorStop(0,'#e0ceffbf')
    glow.addColorStop(.16,'#bd92ff66')
    glow.addColorStop(.5,'#9457eb22')
    glow.addColorStop(1,'#9457eb00')
    ctx.globalAlpha = strength
    ctx.fillStyle = glow
    ctx.fillRect(x-radius*8,y-radius*8,radius*16,radius*16)
    ctx.beginPath()
    ctx.arc(x,y,radius,0,2*Math.PI)
    ctx.fillStyle = palette[0]
    ctx.fill()
    ctx.globalAlpha = 1
  }

  function sky() {
    const rand = random(525)
    document.querySelectorAll('.sky canvas').forEach((canvas, layer) => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      const scale = Math.min(2,devicePixelRatio)
      canvas.width = w * scale
      canvas.height = h * scale
      const ctx = canvas.getContext('2d')
      ctx.scale(scale,scale)
      const count = Math.max(360,Math.round(w*h/890)) * (layer ? .22 : .78)
      for(let i=0;i<count;i++) {
        const x=rand()*w, y=rand()*h, r=rand()
        const size=.55+r*r*(layer?1.5:1)
        const density=x<w*.44 && y>h*.2 && y<h*.8 ? .35 : 1
        if(r>.945 && layer) star(ctx,x,y,1.1,.76*density)
        else {
          ctx.globalAlpha=(.15+.52*rand()**2)*density
          ctx.fillStyle=palette[Math.floor(rand()*6)]
          ctx.fillRect(x,y,size,size)
        }
      }
    })
  }

  function tree() {
    const rand = random(32)
    const base = trees[0].querySelector('canvas')
    const copy = trees[1].querySelector('canvas')
    const ctx = drawing(base)
    packedLayers.forEach((data,z) => {
      ctx.fillStyle=palette[z]
      const digit = i => alphabet.indexOf(data[i])
      for(let i=0;i<data.length;i+=5){
        const x=(digit(i)*64+digit(i+1))/5, y=(digit(i+2)*64+digit(i+3))/5
        const r=rand(), d=digit(i+4)/10*(1.25-z*.075)*(r+.71)
        ctx.globalAlpha=(.12+.76*r*r)*(1-z*.083)
        ctx.fillRect(x,y,d,d)
      }
    })
    litsea.routes.forEach(route => {
      const [x,y] = route.at(-1)
      star(ctx,(x-120)/1.75,(y-85)/1.75,1.65)
    })
    copy.width = copy.height = base.width
    copy.getContext('2d').drawImage(base,0,0)
    trees.forEach(el => el.classList.add('ready'))
  }

  // A few dense paths connect the named contributors within a larger community.
  function network() {
    const ctx = drawing(document.querySelector('.network canvas'))
    const rand = random(163)
    const nodes=[[119,185],[317,317],[515,409],[209,70],[390,104],[496,172],
      [615,270],[362,458],[196,508],[86,415],[41,298],[205,350],[329,175],[465,306]]
    const paths=[[0,3],[3,4],[4,5],[5,6],[2,6],[6,13],[13,5],[4,12],[3,12],[0,12],
      [12,5],[0,10],[10,9],[9,8],[8,7],[7,2],[7,1],[9,11],[11,10],[11,8],[11,1],[12,1],[1,13],[2,13],[0,1],[1,2]]
    paths.forEach(([a,b],index) => {
      const primary = index>=paths.length-2
      const [x,y]=nodes[a], [u,v]=nodes[b]
      const count=primary?2600:320
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(u,v)
      ctx.strokeStyle=primary?'#d1baff':'#8577a1'
      ctx.lineWidth=primary?1.6:.85
      ctx.globalAlpha=primary?.88:.4
      ctx.stroke()
      for(let i=0;i<count;i++) {
        const t=rand(), drift=rand()**3*(primary?35:20)
        ctx.fillStyle=palette[Math.floor(rand()*6)]
        ctx.globalAlpha=rand()*(primary?.73:.5)
        ctx.fillRect(x+(u-x)*t+(rand()-.5)*drift,y+(v-y)*t+(rand()-.5)*drift,1.2,1.2)
      }
    })
    nodes.forEach(([x,y],i) => {
      for(let j=0;j<(i<3?2800:340);j++) {
        const r=rand()**2*(i<3?112:48),a=rand()*6.283
        ctx.fillStyle=palette[Math.floor(rand()*6)]
        ctx.globalAlpha=rand()*.58
        ctx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,1.45,1.45)
      }
      star(ctx,x,y,i<3?11:1.6+rand()*1.8)
    })
  }

  function position(path,progress) {
    const k=Math.max(0,Math.min(1,progress))*(path.length-1)
    const j=Math.min(path.length-2, Math.floor(k))
    return path[j].map((v,i) => v+(path[j+1][i]-v)*(k-j))
  }
  function newBranch() {
    const ctx=drawing(growth)
    const stem=litsea.routes[1].slice(0,11).map(([x,y])=>[(x-120)/1.75,(y-85)/1.75])
    const branch=[stem.at(-1),[422,303],[445,280],[466,252],[475,221],[493,190],[516,149],[532,100],[555,44]]
    const rand=random(39), dust=[]
    function fork(path,start,end,level) {
      for(let i=0;i<(level===0?860:level===1?140:42);i++) {
        const t=rand(),[x,y]=position(path,t),angle=rand()*Math.PI*2
        const spread=(4+t*t*10)*rand()**2
        dust.push([x+Math.cos(angle)*spread,y+Math.sin(angle)*spread,start+t*(end-start),rand(),rand()])
      }
      if(level===3)return
      const count=level?3:13
      for(let i=0;i<count;i++) {
        const t=.1+.8*(i+rand()*.7)/count
        let [x,y]=position(path,t),angle=-1.12+(i%2?1:-1)*(.35+rand()*.65)
        const len=(40+rand()*42)*.54**level
        const twig=[[x,y]]
        for(let j=0;j<6;j++){
          angle+=.32*(rand()-.52)
          x+=Math.cos(angle)*len/6
          y+=Math.sin(angle)*len/6
          twig.push([x,y])
        }
        const from=start+(end-start)*t
        fork(twig,from,Math.min(1,from+.21/(level+1)),level+1)
      }
    }
    fork(branch,0,.9,0)
    dust.sort((a,b)=>a[2]-b[2])
    return t => {
      ctx.clearRect(0,0,660,660)
      const amount=(t-.33)/.67
      for (const [x,y,birth,value,tint] of dust) {
        if(birth>amount)break
        const hot=Math.max(0,1-(amount-birth)*8)
        ctx.globalAlpha=.32+.6*value
        ctx.fillStyle=palette[Math.floor(tint*(hot>.4?2:5))]
        const size=value*1.24+.68+hot
        ctx.fillRect(x,y,size,size)
      }
      star(ctx,...stem.at(-1),3.6)
      const head=amount<0?position(stem,t/.33):position(branch,amount/.9)
      star(ctx,...head,amount<.9?5:4+(1-amount)*35)
    }
  }

  let frame, grow
  function play() {
    cancelAnimationFrame(frame)
    const scene=document.querySelector('.shown').id
    const draw=scene==='saved'?grow:null
    if(!draw)return
    const start=performance.now()
    const duration=1760
    function tick(now) {
      const t=motion.matches?1:Math.min(1,Math.max(0,(now-start-80)/duration))
      draw(t)
      if(t<1)frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  function resize() {
    sky()
    tree()
    network()
    grow=newBranch()
    play()
  }
  motion.addEventListener('change',play)
  resize()
  return {play,resize}
})()
