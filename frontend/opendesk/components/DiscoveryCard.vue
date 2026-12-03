<script setup>
import { formatDate, statuses } from '../api'
defineProps({ desk: { type: Object, required: true } })
</script>

<template>
  <RouterLink class="listing" :to="{ name: 'desk', params: { id: desk.id } }">
    <div class="cover">
      <div class="sheet" aria-hidden="true">
        <header>OpenDesk <span>{{ desk.subject }} / {{ formatDate(desk.createdAt) }}</span></header>
        <div class="workspace">
          <aside>学习空间<b>学习目标</b>讨论<br>任务清单<br>成员</aside>
          <div class="brief">
            <strong>{{ desk.title }}</strong>
            <div>{{ desk.description }}</div>
            <footer>{{ desk.ownerName }} · 发起人
              <span><i v-for="n in desk.capacity" :key="n" :class="{ taken: n <= desk.memberCount }"></i></span>
            </footer>
          </div>
        </div>
      </div>
      <div class="badges">
        <span v-if="desk.status === 'recruiting' && desk.capacity - desk.memberCount === 1">仅剩 1 位</span>
        <span :class="desk.status">{{ statuses[desk.status] }}</span>
      </div>
    </div>
    <div class="copy">
      <h3>{{ desk.title }}</h3>
      <div class="details">
        <b>{{ desk.subject }}</b><b>{{ desk.capacity }} 人组</b>
        <strong :class="{ full: desk.memberCount >= desk.capacity }">{{ desk.memberCount }}/{{ desk.capacity }} 人</strong>
      </div>
      <p>{{ desk.description }}</p>
      <span class="sr-only">{{ desk.ownerName }} 发起于 {{ formatDate(desk.createdAt) }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
:global(.discover-page .discovery-results) { max-width:1438px; margin-inline:auto; }
:global(.discover-page .desk-list) { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(20px,2.5vw,36px); }
@media(max-width:1000px) { :global(.discover-page .desk-list) { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media(max-width:660px) { :global(.discover-page .desk-list) { grid-template-columns:minmax(0,1fr); } }
.listing { container-type:inline-size; display:block; min-width:0; overflow:hidden; border:1px solid #e5e5e5; border-radius:clamp(13px,1.3vw,19px); background:white; color:#171721; }
.cover { aspect-ratio:4/3; position:relative; overflow:hidden; background:radial-gradient(circle at 96% 99%,transparent 11%,#79bdca 11.3% 11.7%,transparent 12%),radial-gradient(circle at 42% 6%,transparent 9%,#e6ebef 9.3% 9.8%,transparent 10%),#efefef; }
.cover::before { content:''; position:absolute; left:2%; top:32%; width:9%; height:14%; background:radial-gradient(#79bdca 35%,transparent 40%) 0 0/1.7cqw 1.7cqw; }
.sheet { position:absolute; inset:11.5% 3.8%; background:var(--sheet,white); color:var(--type,#171721); box-shadow:0 1.4cqw 2cqw #0004; display:flex; flex-direction:column; font-size:2.2cqw; overflow:hidden; }
.sheet header,.brief footer { display:flex; align-items:center; justify-content:space-between; gap:2cqw; }
.sheet header { padding:2cqw 3cqw; font-weight:800; border-bottom:1px solid #8883; }
.sheet header span { font-weight:400; }
.workspace { display:flex; flex:1; min-height:0; }
aside { width:25%; padding:3cqw 2cqw; background:var(--rail,#273f38); color:white; line-height:2.4; }
aside b { display:block; background:#ffffff26; padding-inline:1cqw; }
.brief { flex:1; min-width:0; display:flex; flex-direction:column; padding:4cqw; gap:2cqw; overflow-wrap:anywhere; }
.brief strong,.brief div,h3,.copy p { display:-webkit-box; -webkit-box-orient:vertical; overflow:hidden; }
.brief strong { font-size:4.1cqw; line-height:1.3; -webkit-line-clamp:2; }
.brief div { line-height:1.6; -webkit-line-clamp:3; }
.brief footer { margin-top:auto; border-top:1px solid #8885; padding-top:2cqw; }
footer span { display:flex; gap:.6cqw; flex:none; }
footer i { width:2cqw; height:2cqw; border-radius:50%; background:#dde1ff; }
footer .taken { background:#5865f2; }
.listing:nth-child(3n+2) { --sheet:#fff7e7; --rail:#813952; }
.listing:nth-child(3n+2) .workspace { flex-direction:row-reverse; }
.listing:nth-child(3n) { --sheet:#101327; --type:#f7f7fc; --rail:#242b55; }
.listing:nth-child(6n+5) { --sheet:#5865f2; --type:white; --rail:#343eac; }
.badges { position:absolute; top:4cqw; right:4cqw; display:flex; gap:4cqw; }
.badges span { border-radius:100px; background:#dc214e; color:white; font-weight:700; font-size:clamp(12px,4cqw,18px); line-height:1.7; padding-inline:2.6cqw; }
.badges .recruiting { background:#dde1ff; color:#3946ad; }
.badges .active { background:#30786e; }
.badges .completed { background:#4955ad; }
.copy { padding:8cqw; overflow-wrap:anywhere; }
h3 { font-size:clamp(20px,6.6cqw,30px); font-weight:500; line-height:1.3; -webkit-line-clamp:2; }
.listing:is(:hover,:focus-visible) h3 { text-decoration:underline; text-underline-offset:.15em; }
.details { display:flex; flex-wrap:wrap; align-items:center; gap:2.6cqw; margin:3cqw 0 4cqw; }
.details b { background:#e2f2ff; color:#2675b8; padding:0 1.7cqw; border-radius:1cqw; font-size:clamp(13px,4.5cqw,21px); line-height:1.6; }
.details b+b { background:#fff3c6; color:#a95a00; }
.details strong { margin-left:auto; display:flex; align-items:center; gap:2cqw; font-size:clamp(12px,4cqw,18px); }
.details strong::before { content:''; background:#51cfa1; width:4cqw; height:4cqw; border-radius:.5cqw; }
.details .full::before { background:#f3bb24; }
.copy p { color:#686875; font-size:clamp(15px,4.7cqw,21px); line-height:1.52; -webkit-line-clamp:5; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
</style>
