import { h } from 'vue'

// Rebuild supported editor elements in an inert template. Shared by display and draft recovery.
const allowed = new Set('div p pre blockquote b i strong em u ol ul li br a img span font'.split(' '))
export function cleanMarkup(html) {
  const input=document.createElement('template')
  input.innerHTML=html
  const result=document.createDocumentFragment()
  function copy(node,parent){
    if (node.nodeType===3){parent.append(node.data);return}
    const tag=node.localName
    if(!allowed.has(tag))return
    const target=document.createElement(tag==='font'?'span':tag)
    if(tag==='img'){
      const src=node.getAttribute('src')||''
      if(!/^data:image\/(jpeg|png|webp);base64,/i.test(src))return
      target.src=src
      target.alt='Attached image'
    }
    if(tag==='a'&&/^https?:\/\//i.test(node.getAttribute('href')||'')){
      target.href=node.getAttribute('href')
      target.target='_blank'
      target.rel='noopener noreferrer'
    }
    const style=node.style
    target.style.color=style.color||node.getAttribute('color')||''
    target.style.backgroundColor=style.backgroundColor
    target.style.textAlign=style.textAlign
    for(const child of node.childNodes)copy(child,target)
    parent.append(target)
  }
  for(const node of input.content.childNodes)copy(node,result)
  return result
}
function render(node,show){
  if(node.nodeType===3)return node.data
  const content=h(node.localName,Object.fromEntries([...node.attributes].map(a=>[a.name,a.value])),
    node.hasChildNodes()?Array.from(node.childNodes,child=>render(child,show)):undefined)
  if(node.localName!=='img'||node.closest('a'))return content
  return h('button',{class:'attachment',type:'button','aria-label':'Enlarge attached image',
    onClick:()=>show(node)},[content])
}
export default function Rich({html},{emit}){
  const documentBody=cleanMarkup(html)
  const images=Array.from(documentBody.querySelectorAll('img'))
  const show=node=>emit('photo',images.map(img=>img.src),images.indexOf(node))
  return h('div',{class:'rich'},Array.from(documentBody.childNodes,node=>render(node,show)))
}
Rich.props=['html']
Rich.emits=['photo']
