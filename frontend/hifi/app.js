const $=s=>document.querySelector(s), main=$('main'), nav=$('nav'), header=$('header')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(i,t,f)=>'<button type="button" title="'+t+'" aria-label="'+t+'" onclick="'+f+'">'+icons[i]+'</button>'
const names=['林知夏','苏禾','陈一舟','周予安','OpenDesk'], bio=['喜欢把物理问题画出来。','建筑与光影记录者。','数学系，偶尔拍照。','在学物理和设计。','一起探索知识。']
function face(i){return `<span class="face" style="background:${['#f1d6ac','#b9d6cd','#b9c9e1','#f0d3bb','#cde3ef'][i]}"><svg viewBox="0 0 64 64"><path fill="${['#304146','#884d29','#313047','#292631','#347984'][i]}" d="M5 70Q6 45 32 45T59 70M10 45Q2 5 32 5T54 45Z"/><ellipse cx="32" cy="32" rx="18" ry="19" fill="#fff0db"/><path d="${i%2?'M12 29Q12 6 34 9L52 26L33 18L25 26L26 20Z':'M12 28Q14 4 37 10L53 28Q31 25 28 16Q25 24 12 28'}" fill="#302a29"/><circle cx="25" cy="32" r="2"/><circle cx="39" cy="32" r="2"/><path d="M28 40q4 4 8 0" stroke="#663b32" fill="none"/></svg></span>`}
const art=`<figure><svg viewBox="0 0 416 234" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#48789b"/><stop offset="1" stop-color="#c6e1df"/></linearGradient><filter id="grain"><feTurbulence baseFrequency=".65" numOctaves="3"/></filter></defs><path fill="url(#sky)" d="M0 0h416v234H0z"/><circle fill="#fff3d4" cx="285" cy="57" r="24"/><path fill="#f5ca94" d="M0 86L169 15v219H0"/><path fill="#a54e31" d="M169 15l66 55v164h-66"/><path fill="#f4e0b6" d="M218 158L416 85v149H218"/><path fill="#bd6441" d="M0 143L103 98v136H0"/><path fill="#633c37" d="M103 98L232 234H103"/><path fill="#244353" d="M257 234v-45a42 42 0 0 1 84 0v45"/><path fill="#d88955" d="M268 234v-43q0-35 38-43q-49-5-49 43v43"/>${Array.from({length:9},(_,i)=>`<path fill="#ffe4ae" d="M${22+i*17} ${154+i*10}h53l18 10h-71z"/><path fill="#c47b50" d="M${22+i*17} ${154+i*10}h53v10H${22+i*17}z"/>`).join('')}<path fill="#203749" opacity=".52" d="M341 162l75 51v21h-75"/><path filter="url(#grain)" opacity=".16" d="M0 0h416v234H0z"/></svg></figure>`
let posts=[
[0,'电势为零的地方，电场也为零吗？','两个等量异号电荷的中点让我有些困惑。','静电学','8m'],
[1,'只用三个颜色，如何画出午后阳光照在建筑上的感觉？','这周练习把街角的建筑拆成简单的几何形状。试了几次才发现，决定时间感的是阴影的方向和长度。下面这张保留了墙面的暖色和天空的蓝色，你会先注意到哪里？','插画','26m'],
[2,'为什么样本方差的分母是 n − 1？','如果已经知道样本的平均数，最后一个数据还可以自由变化吗？','概率统计','1h'],
[3,'如何判断一张照片的视觉重心？','构图时，我总会先看最亮的部分。','摄影','3h'],
[2,'','中点的电势为零，电场却不为零。两个电荷在这里产生的电势大小相等、符号相反，而电场方向相同，都从正电荷指向负电荷。','','5m'],
[0,'','所以把电势画成高度，电场就对应坡度吗？','','3m'],
[2,'','对，沿某个方向的电场分量等于电势沿这个方向的变化率取负值。','','现在']]
let children={0:[4],4:[5],5:[6]}, liked=[1,2],viewed=[0,2,1],asked=[3],home=[0,1,2,3],queries=['为什么电场线越密的地方电势不一定越高？','电势为零的地方，电场也为零吗？','如何画出午后的光影？'], unread=true, timer
function say(s){toast.textContent=s;clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',2400)}
function by(i,t=''){return `<a class="by" href="#profile/${i}">${face(i)}${names[i]} <small>${t}</small></a>`}
function card(id,url='post/'+id){let [i,t,p,k,h]=posts[id];return `<article onclick="if(!event.target.closest('a')&&!getSelection().toString())location.hash='${url}'">${by(i,h)}<a href="#${url}">${t?'<h2>'+esc(t)+'</h2>':''}<p>${esc(p)}</p>${id===1?art:''}</a>${k?'<label>'+k+'</label>':''}</article>`}
const feed=ids=>'<div class="feed">'+(ids.length?ids.map(id=>card(id)).join(''):'<article>暂无内容</article>')+'</div>'
function closePop(){document.querySelectorAll('.pop').forEach(e=>e.remove())}
function popup(el,html,style=''){closePop();if(html)el.insertAdjacentHTML('beforeend','<div class="pop" style="'+style+'">'+html+'</div>')}
function suggest(){popup($('form'),queries.map((s,i)=>s.includes(q.value.trim())?`<button type="button" onclick="ask(queries[${i}])">${icons.history}${esc(s)}</button>`:'').join(''))}
function ask(s){s=s.trim();if(!s)return;queries=[s,...queries.filter(x=>x!==s)].slice(0,6);closePop();location.hash=(/电势|电场|电荷/.test(s)?'answer':'edit')+'/0/'+encodeURIComponent(s)}
function account(){popup(header,by(3)+'<button onclick="location.hash=\'profile\'">查看个人主页</button><button onclick="location.hash=\'login\'">切换账户</button><button onclick="location.hash=\'login\'">退出登录</button>')}
function alerts(){popup(header,unread?'<button onclick="unread=false;location.hash=\'post/0\';render()">陈一舟 回答了你关注的问题 · 5m</button>':'暂无通知','width:320px;right:64px;top:56px')}
document.addEventListener('click',e=>{if(!e.target.closest('.pop,form,header button'))closePop();if(e.target.closest('nav a')&&innerWidth<1200)nav.hidden=true},true)
onkeydown=e=>{if(e.key==='Escape'){if($('.pop'))closePop();else{document.activeElement.blur();if(innerWidth<1200)nav.hidden=true}}}
nav.hidden=innerWidth<1200
function render(){
let [page,num,raw='',root]=location.hash.slice(1).split('/'),id=Number(num||0),query=decodeURIComponent(raw),origin=Number(root||0)
page=page||'home';closePop()
header.innerHTML=btn('menu','菜单','nav.hidden=!nav.hidden')+'<strong><a href="#home" onclick="scrollTo(0,0)">OpenDesk</a></strong>'+(page==='reply'?`<a href="#post/${origin}">${esc(posts[origin][1])}</a>`:`<form onsubmit="ask(q.value);return false"><input id="q" aria-label="Ask" value="${esc(query)}" placeholder="Ask" autocomplete="off" onfocus="suggest()" oninput="suggest()"><button aria-label="搜索">${icons.search}</button></form>`)+'<span class="end"></span>'+(page==='edit'||page==='respond'?'<button class="primary" onclick="publish()">Publish</button>':`<button aria-label="通知" class="${unread?'dot':''}" onclick="alerts()">${icons.bell}</button><button aria-label="账户" onclick="account()">${face(3)}</button>`)
nav.innerHTML=['home','library','profile','viewed','liked','asked'].map((s,i)=>`<a ${i===1?'aria-disabled="true"':'href="#'+s+'"'} class="${page===s?'active':''}">${icons[['house','library','user-round','eye','heart','circle-question-mark'][i]]}${s}</a>`).join('')
let lists={home,viewed,liked,asked}
if(lists[page])main.innerHTML=(page==='home'?'':'<h1>'+page+'</h1>')+feed(lists[page])
if(page==='profile'){
let i=num?+num:3
main.innerHTML=`<div class="wide"><div class="big row">${face(i)}<div><h1>${names[i]}</h1>@${['summer','suhe','yizhou','yuan','opendesk'][i]}<p>${bio[i]}</p></div></div><h3>活动记录 <small>过去一年</small></h3><div class="heat">${Array.from({length:364},(_,j)=>'<i style="background:'+['#eee','#ffe2dd','#ffc8bf','#ffaaa1','#ec8079'][Math.floor(5*Math.pow(Math.abs(Math.sin((j+1)*234.27+i)*Math.cos(j*.075)),2))]+'"></i>').join('')}</div></div>`+(i===3?['viewed','asked','liked'].map(k=>'<h3>'+k+'<a href="#'+k+'">view all</a></h3>'+feed(lists[k].slice(0,1))).join(''):'<h3>发布的帖子</h3>'+feed(home.filter(j=>posts[j][0]===i)))}
const side=i=>`<aside>${face(i)}<b>${names[i]}</b>${bio[i]}</aside>`
if(page==='answer')main.innerHTML=side(4)+`<div class="read"><h1>电场强度与电势的大小有什么关系？</h1><p>电场越强，沿电场方向每走相同的距离，电势下降得越快。电势本身有多高，还取决于你把哪里定为零。</p><p>想象一条山路。海拔很高的地方可以很平坦，海拔很低的地方也可以很陡。电势类似海拔，电场强度的大小类似最陡方向上的坡度。</p></div><h3>Quotes (1)<small>Viewed</small></h3><div class="feed">${card(4,'post/0/'+raw)}</div><h3><a href="#edit/0/${raw}">仍有疑问？向社区提问 →</a></h3>`
if(['post','reply'].includes(page)){
let [i,t,p,k,h]=posts[id],r=page==='post'?id:origin, replies=children[id]||[]
if(page==='post')viewed=[id,...viewed.filter(x=>x!==id)]
main.innerHTML=side(i)+`<div class="read">${by(i,h)}<h1>${esc(t)}</h1><p>${esc(p)}</p>${id===1?art:''}${k?'<label>'+k+'</label>':''}</div><div class="row"><button aria-label="点赞" aria-pressed="${liked.includes(id)}" class="${liked.includes(id)?'liked':''}" onclick="toggleLike(${id})">${icons.heart}</button><a href="#respond/${id}//${r}">写回答</a></div><h3>Responses (${replies.length})</h3><div class="feed">${replies.map(j=>card(j,'reply/'+j+'//'+r)).join('')}</div>`}
if(['edit','respond'].includes(page)){
if(page==='edit'&&query)say('还没有匹配答案，成为第一个提问的人吧')
main.innerHTML=`<div class="wide editor"><textarea id="titleBox" placeholder="标题">${esc(query)}</textarea><input placeholder="副标题" id="sub">${by(3)}<div class="tools">${'undo redo bold italic code palette highlighter link image quote list align-left'.split(' ').map((x,i)=>btn(x,'撤销 重做 粗体 斜体 代码 颜色 高亮 链接 图片 引用 列表 对齐'.split(' ')[i],'format('+i+')')).join('')}</div><div contenteditable class="body" data-tip="${page==='edit'?'描述你的问题…':'写下你的回答…'}"></div></div>`
window.publish=()=>{let t=titleBox.value.trim(),p=[sub.value,$('.body').innerText].filter(Boolean).join('\n');if(page==='edit'?!t:!p.trim())return say('请先填写内容');let j=posts.push([3,t,p,page==='edit'?'首问':'','现在'])-1;if(page==='edit'){home.unshift(j);asked.unshift(j);location.hash='post/'+j}else{(children[id]??=[]).unshift(j);location.hash='reply/'+j+'//'+origin}}}
if(page==='login')main.innerHTML='<div class="feed"><article><h1>登录或注册</h1><p>选择示例账户继续体验</p>'+by(3)+'<button class="primary" onclick="location.hash=\'home\'">进入 OpenDesk</button></article></div>'
}
function toggleLike(i){liked=liked.includes(i)?liked.filter(x=>x!==i):[i,...liked];render()}
function format(i){$('.body').focus();let v=[null,null,null,null,'pre','#356681','#fff099',null,null,'blockquote'][i];if(i===7||i===8){v=prompt('https://');if(!/^https:\/\//.test(v))return}document.execCommand('undo redo bold italic formatBlock foreColor hiliteColor createLink insertImage formatBlock insertUnorderedList justifyLeft'.split(' ')[i],false,v)}
history.scrollRestoration='manual'
const positions=new Map();let restore=false
window.navigation?.addEventListener('navigate',e=>{
  positions.set(navigation.currentEntry.key,scrollY)
  restore=e.navigationType==='traverse'
})
onhashchange=()=>{let y=restore?positions.get(navigation.currentEntry.key):0;render();scrollTo(0,y||0)}
render()


