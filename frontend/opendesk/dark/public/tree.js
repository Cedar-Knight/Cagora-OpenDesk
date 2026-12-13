const $=s=>document.querySelector(s),trees=[...document.querySelectorAll('.tree')],alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',points=[];
let seed=32;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
packedLayers.forEach((a,z)=>{for(let i=0;i<a.length;i+=5){let n=j=>alpha.indexOf(a[i+j]);points.push([(n(0)*64+n(1))/5,(n(2)*64+n(3))/5,n(4)/10,z,rand()])}});
function render(){
let base=trees[0].querySelector('canvas'),size=Math.min(2200,Math.round(base.clientWidth*Math.max(2,devicePixelRatio)));if(base.width===size&&base.height===size)return; base.width=base.height=size;
let c=base.getContext('2d');c.scale(size/660,size/660);let last=-1;
for(let [x,y,w,z,r] of points){
if(last!==z){last=z;c.fillStyle=['#ffffff','#eae4ff','#cfbcff','#aa90ea','#8969ce','#7253b0'][z]}
c.globalAlpha=(.12+.76*r*r)*(1-z*.083);let d=w*(1.25-z*.075)*(r+.71);c.fillRect(x,y,d,d)}
let other=trees[1].querySelector('canvas');other.width=other.height=size;other.getContext('2d').drawImage(base,0,0)
}
const routes=litsea.routes.map(r=>r.map(([x,y])=>[(x-120)/1.75,(y-85)/1.75]));
const known=[[2,14,'Python'],[0,10,'Loops'],[4,15,'CS50'],[1,7,'Algorithms'],[1,10,'Search']];
const stem=routes[1].slice(0,11),tip=[555,44];
const branch=[stem.at(-1),[422,303],[445,280],[466,252],[475,221],[493,190],[516,149],[532,100],tip];
const sparks=[],forks=[];
function fork(path,from,to,depth){
 from=Math.min(.94,from);to=Math.min(1,to);forks.push({path,from,to,depth});
 for(let n=0;n<(depth===0?680:depth===1?130:40);n++){
 let u=rand(),[x,y]=pos(path,u),spread=(depth?2:3)+u*u*(depth?9:3),angle=rand()*6.283,d=spread*rand()**2;
 sparks.push([x+d*Math.cos(angle),y+d*Math.sin(angle),from+u*(to-from),rand(),angle])}
 if(depth>=3)return;
 for(let n=0;n<(depth?3:13);n++){
 let u=.12+.84*(n+rand()*.7)/(depth?3:13),[x,y]=pos(path,u),a=-1.12+(n%2?1:-1)*(.35+rand()*.65),len=(40+rand()*42)*.54**depth;
 let twig=[[x,y]];for(let j=1;j<=6;j++){a+=.32*(rand()-.52);x+=Math.cos(a)*len/6;y+=Math.sin(a)*len/6;twig.push([x,y])}
 let start=from+(to-from)*u;fork(twig,start,start+.21/(depth+1),depth+1)
 }
}
function pos(path,t){
 let k=Math.min(1,Math.max(0,t))*(path.length-1),j=Math.min(path.length-2,Math.floor(k)),a=path[j],b=path[j+1];return a.map((v,i)=>v+(b[i]-v)*(k-j))
}
fork(branch,0,.82,0);
const layers=trees.map((el,i)=>{
 let cv=document.createElement('canvas');cv.width=cv.height=1320;cv.className='light';el.append(cv);
 function tag([x,y],name,side,newborn=false){
 let t=document.createElement('a'); t.href='./index.html#/lookup/'+encodeURIComponent(name); t.setAttribute('aria-label','Search for '+name);t.className='topic '+side+(newborn?' new':'');t.style.left=x/6.6+'%';t.style.top=y/6.6+'%';t.textContent=name;el.append(t)
 }
 known.forEach(([r,k,n],j)=>tag(routes[r][k],n,j===1||j===3?'left':'right'));
 if(i)tag(tip,'Binary search','left',true);
 let ctx=cv.getContext('2d');ctx.scale(2,2);return ctx
});
let scene=-1,animation;
function showTree(i){
 if(i===scene)return;
 scene=i;cancelAnimationFrame(animation);
 trees[1].classList.remove('grown');
 trees.forEach(tree=>{tree.classList.remove('ready');tree.dispatchEvent(new Event('ready'))});
 if(i<0)return;
 const ctx=layers[i],start=performance.now(),clamp=v=>Math.min(1,Math.max(0,v));
 function ray(path,t,opacity,width){
 if(t<=0)return;
 ctx.lineJoin="round";ctx.lineCap="round";ctx.globalAlpha=opacity;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...path[0]);
 const seq=path.slice(0,Math.ceil((path.length-1)*t));seq.push(pos(path,t));
 for(let j=1;j<seq.length-1;j++){let [a,b]=seq[j],n=seq[j+1];ctx.quadraticCurveTo(a,b,(a+n[0])/2,(b+n[1])/2)}ctx.lineTo(...seq.at(-1));ctx.stroke()
 }
 function glow(x,y,r,a){
 let grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#fff');grad.addColorStop(.13,'#d7c1ff');grad.addColorStop(.34,'#9861ff80');grad.addColorStop(1,'#834fff00');ctx.fillStyle=grad;ctx.globalAlpha=a;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function frame(now){
 let t=reduced.matches?5:Math.max(0,now-start)/1000;
 ctx.clearRect(0,0,660,660);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#d6c5ff';
 known.forEach(([r,k],j)=>{
 let p=routes[r].slice(0,k+1),u=clamp((t-j*.1)/1.1);
 ray(p,i?1:u,.28,.85);glow(...p.at(-1),13,.75);
 if(!i&&u<1&&u>0)glow(...pos(p,u),12,.95)
 });
 if(!i&&t<1.55){
 const phase=clamp((t-.08)/1.39);
 ctx.fillStyle='#dfd2ff';
 for(let j=0;j<points.length;j+=9){
 const [x,y,w,z,r]=points[j],f=clamp((phase-(610-y)*.00086-r*.13)*3.15);
 if(f===0||f===1)continue;
 const e=(1-f)**3,d=.6+w*(1.4+r);
 ctx.globalAlpha=Math.sin(f*Math.PI)*.82;
 ctx.fillRect(x+(x-310)*e*.48+e*45*Math.sin(j),y+e*84*(r-.25),d,d)
 }
 }
 if(i){
 let f=clamp((t-.12)/.65),g=clamp((t-.77)/1.36);
 ray(stem,f,.88,1.5);if(f<1)glow(...pos(stem,f),21,1);
 forks.forEach(({path,from,to,depth})=>ray(path,clamp((g-from)/(to-from)),[.93,.48,.26,.10][depth],[1.8,1,.65,.55][depth]));
 ctx.fillStyle='#c7a4ff';
 for(let [x,y,u,v,a] of sparks){
 if(u>g)continue;
 let life=clamp((g-u)*7+(t-2.13>0?(t-2.13)*3:0)),offset=(1-life)**2*(8+30*v),d=.47+v*1.36;
 ctx.globalAlpha=(.25+.66*v)*(1-.67*life);ctx.fillRect(x+offset*Math.cos(a),y+offset*Math.sin(a),d,d)
 }
 if(g>0&&g<.82)glow(...pos(branch,g/.82),23,1);
 if(g>=.82){trees[1].classList.add('grown');let u=clamp((t-1.88)/.68);glow(...tip,15+29*Math.sin(u*3.14),1);
 ctx.strokeStyle='#c9aaff';ctx.globalAlpha=(1-u)*.9;ctx.lineWidth=1;ctx.beginPath();ctx.arc(...tip,5+45*u,0,Math.PI*2);ctx.stroke()}
 }
 if(t<(i?2.62:1.55))animation=requestAnimationFrame(frame);
 else {trees[i].classList.add('ready');trees[i].dispatchEvent(new Event('ready'))}
 }
 animation=requestAnimationFrame(frame)
}
const hoverOK=matchMedia('(any-hover:hover)');
const paths=known.map(([r,k])=>routes[r].slice(0,k+1));
paths.push([...stem,...branch.slice(1)]);
trees.forEach((tree,i)=>{
 const tags=[...tree.querySelectorAll('.topic')];
 tree.insertAdjacentHTML('beforeend','<svg class="trace" viewBox="0 0 660 660" aria-hidden="true"><g fill="none" stroke-linejoin="round"><path stroke="#c2a1ff" stroke-opacity=".32" stroke-width="4"/><path stroke="#b792ed" stroke-width="1.4"/><path class="stream" stroke="#fff6ff" stroke-width="2.9" stroke-linecap="round"/></g><circle class="halo" r="8" fill="none" stroke="#deceff" stroke-width="1.4"/></svg>');
 const svg=tree.querySelector('.trace'),halo=svg.querySelector('.halo');
 let over=-1;
 function draw(){
  const n=over;
  if(n<0||(!hoverOK.matches&&!tree.contains(document.activeElement))||!tree.closest('section').classList.contains('shown')||!tree.classList.contains('ready')){
   tree.classList.remove('tracing');tags.forEach(tag=>tag.classList.remove('linked','selected'));return
  }
  const route=paths[n],rev=route.slice().reverse(),d='M'+rev[0]+rev.slice(1,-1).map(([a,b],j)=>'Q'+a+','+b+' '+(a+rev[j+2][0])/2+','+(b+rev[j+2][1])/2).join('')+'L'+rev.at(-1);
  svg.querySelectorAll('g:first-child path').forEach(p=>p.setAttribute('d',d));
  halo.setAttribute('transform','translate('+route.at(-1).join(' ')+')');
  tags.forEach((tag,j)=>{tag.classList.toggle('selected',j===n);tag.classList.toggle('linked',route.includes(paths[j].at(-1)))});
  tree.classList.add('tracing')
 }
 tags.forEach((tag,n)=>{
  tag.addEventListener('focus',()=>{over=n;draw()})
  tag.addEventListener('blur',()=>{over=-1;draw()})
  tag.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){over=n;draw()}});
  tag.addEventListener('pointerleave',()=>{over=-1;draw()})
 });
 new MutationObserver(()=>{if(!tree.closest('section').classList.contains('shown'))over=-1;draw()}).observe(tree.closest('section'),{attributes:true,attributeFilter:['class']});
 tree.addEventListener('ready',draw);
 hoverOK.addEventListener('change',draw);
});
render();let timer;onresize=()=>{clearTimeout(timer);timer=setTimeout(render,130)};
const pages=[...document.querySelectorAll('section')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sky=$('#sky'),ink=sky.getContext('2d'),clip=x=>Math.max(0,Math.min(1,x));
let particles=[],skyFrame=0,skyTime=0,skyProgress=0,skyTarget=0;
function prepareSky(){
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
 sky.width=w*d;sky.height=h*d;ink.setTransform(d,0,0,d,0,0);
 const b=trees[1].getBoundingClientRect(),top=trees[1].offsetTop+$('#saved').offsetHeight-h,w0=b.width/660;
 let ns=Math.round(Math.max(2600,Math.min(11500,w*h/92)));
 seed=891;particles=[];
 const band=$('#six').getBoundingClientRect(),base=band.top-$('#stars').getBoundingClientRect().top;
 for(let j=0;j<ns;j++){
 const [x,y]=j%12?points[Math.floor(rand()*points.length)]:sparks[Math.floor(rand()*sparks.length)];
 let u=rand(),v=rand(),z=rand(),s=.52+1.58*z**7,lit=j%6===0;
 let a=(.28+rand()*.72);
 if(lit){
 let k=j/6%8|0,cell=band.width/8,rx=rand(),ry=rand();
 if(rand()<.46){if(rand()<.5)rx=rand()<.5?.08:.92;else ry=rand()<.5?.10:.90}
 u=(band.left+(k+.06+.88*rx)*cell)/w;
 v=(base+band.height*(.07+.86*ry))/h;
 s*=.83;a*=k===5?.45:.12;lit=k+1
 }else{
 if(j%4){
 let theta=rand()*Math.PI*2,R=.49+(rand()+rand()+rand()-1.5)*.21;
 let dx=Math.cos(theta)*R,dy=Math.sin(theta)*R*.69;
 u=.5+dx;v=.5+dy-dx*.58+.06*Math.sin(dx*9);
 s*=.8;a*=.9;
 }
 a*=.045+.955*clip((Math.hypot((u-.5)*1.4,(v-.5)*2)-.31)*4);
 }
 particles.push([b.left+x*w0,top+y*w0,u*w,v*h,s,a,.17*y/660+rand()*.12,rand()*2-1,lit])
 }
}

function disperse(t){
 skyProgress=t;ink.clearRect(0,0,innerWidth,innerHeight);
 trees[1].style.opacity=1-clip(t*3.2);
 trees[1].inert=t>=.29;
 ink.fillStyle='#dacaff';ink.strokeStyle='#bc96ff';ink.lineWidth=.85;ink.beginPath();
 let j=0;
 for(let [x,y,u,v,s,a,delay,bend,lit] of particles){
 const f=clip((t-delay)/(1-delay)),p=1-(1-f*f)**4,q=p*(1-p)*(bend+.76);
 let X=x+(u-x)*p-(v-y)*q,Y=y+(v-y)*p+(u-x)*q;
 let land=0;
 if(lit){
  let r=clip((t-.52)/.46);land=r*r*(3-2*r);
  X+=Math.cos(bend*13)*innerWidth*.47*(1-land)*p;
  Y+=Math.sin(bend*13)*innerHeight*.54*(1-land)*p;
 }
 j++;
 let vel=f*(1-f*f)**3;
 if(j%5===0&&vel>.001){ink.moveTo(X,Y);ink.lineTo(X-(u-x-(v-y)*(1-2*p)*(bend+.76))*vel*.15,Y-(v-y+(u-x)*(1-2*p)*(bend+.76))*vel*.15)}
 ink.globalAlpha=Math.min(1,(a+vel*.56)*clip(t*9));
 ink.fillRect(X,Y,s,s);
 if(s>1.72&&!lit){
 ink.globalAlpha=a*.11;ink.fillRect(X-2,Y-2,6,6);
 ink.globalAlpha=a*.59;ink.fillRect(X-4,Y+.5,10,.68);ink.fillRect(X+.5,Y-4,.68,10)
 }
 }
 ink.globalAlpha=.23;ink.stroke();ink.globalAlpha=1;
}
// Follow the reader. A pause partway down the page pauses the transition too.
function approachSky(now){
 skyFrame=0;
 const elapsed=Math.max(0,Math.min(90,now-skyTime));
 skyTime=now;
 const next=skyTarget>skyProgress
   ? Math.min(skyTarget,skyProgress+elapsed/1530)
   : Math.max(skyTarget,skyProgress-elapsed/440);
 disperse(next);
 if(next!==skyTarget)skyFrame=requestAnimationFrame(approachSky)
}
function skyScroll(){
 const dist=innerHeight-$('#stars').getBoundingClientRect().top;
 if(reduced.matches||dist<=1){
  if(!sky.hidden){
   cancelAnimationFrame(skyFrame);
   skyFrame=skyTarget=skyProgress=0;
   sky.hidden=true;
   trees[1].inert=false;
   trees[1].style.opacity=trees[1].style.translate='';
  }
  return
 }
 if(sky.hidden){sky.hidden=false;prepareSky()}
 trees[1].style.translate='0 '+Math.min(innerHeight,dist)+'px';
 skyTarget=clip(dist/(innerHeight*.95));
 sky.style.opacity=clip(dist/(innerHeight*.3));
 if(!skyFrame&&skyTarget!==skyProgress){
  skyTime=performance.now();
  skyFrame=requestAnimationFrame(approachSky)
 }
}
addEventListener('resize',()=>{if(!sky.hidden){prepareSky();disperse(skyProgress)}});

function update(){
 skyScroll();
 let center=innerHeight/2;
 for(const el of pages){
  let r=el.getBoundingClientRect(),on=r.top<=center&&r.bottom>center;
  el.classList.toggle('shown',on);
  if(on)showTree(el.id==='home'?0:el.id==='saved'?1:-1);
 }
}
let pendingFrame
function schedule(){
 if(!pendingFrame) pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;update()})
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
addEventListener('pageshow',schedule)
reduced.addEventListener('change',()=>{scene=-1;update()})
update()

