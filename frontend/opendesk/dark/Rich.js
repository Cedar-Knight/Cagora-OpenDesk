import { h } from 'vue'
// Rebuild only editor-supported elements; never insert saved HTML into the live document.
const allowed=new Set('div p pre blockquote b i strong em u ol ul li br a img span font'.split(' '))
function render(node){
  if(node.nodeType===3)return node.data
  const tag=node.localName
  if(!allowed.has(tag))return node.textContent
  if(tag==='img')return /^data:image\/(jpeg|png|webp);base64,/i.test(node.src)?h('img',{src:node.src,alt:'Attached image'}):null
  const attr={}
  if(tag==='a'&&/^https?:\/\//i.test(node.getAttribute('href')||''))Object.assign(attr,{href:node.href,target:'_blank',rel:'noopener noreferrer'})
  attr.style={color:node.style.color||node.getAttribute('color'),backgroundColor:node.style.backgroundColor}
  return h(tag,attr,Array.from(node.childNodes,render))
}
export default function Rich({html}){
  const template=document.createElement('template')
  template.innerHTML=html
  return h('div',{class:'rich'},Array.from(template.content.childNodes,render))
}
