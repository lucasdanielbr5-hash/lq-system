/* Persistência de comunicados e correção de sobreposição */
(()=>{
'use strict';
const storePrefix='lqe:dismissed-notice:v1:';
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const read=k=>{try{return localStorage.getItem(k)==='1'}catch{return false}};
const write=k=>{try{localStorage.setItem(k,'1')}catch{}};
function notices(){
 const host=document.getElementById('platform-announcement-host');if(!host)return;
 host.querySelectorAll('.platform-announcement').forEach(el=>{
  const copy=el.querySelector('.platform-announcement-copy')||el;
  if(/\\bsupabase\\b|erro (?:interno|técnico) do sistema|falha de conexão com o banco/i.test(copy.textContent)){el.style.display='none';return}
  const key=storePrefix+hash((el.dataset.id||el.dataset.announcementId||'')+'|'+copy.textContent.trim());
  if(read(key)){el.style.display='none';return}
  if(el.querySelector('.lqe-announcement-close'))return;
  const close=document.createElement('button');close.type='button';close.className='lqe-announcement-close';close.setAttribute('aria-label','Fechar comunicado');close.title='Fechar comunicado';close.textContent='×';
  close.onclick=()=>{write(key);el.style.display='none'};
  el.appendChild(close);
 });
}
function online(){
 const root=document.getElementById('workspace');if(!root)return;
 root.querySelectorAll('h1,h2,h3,h4,strong,[role="dialog"]').forEach(el=>{
  if(!/professor(?:es)?\s+(?:on-?line|conectad[oa]s?)/i.test(el.textContent.trim()))return;
  const modal=el.closest('[role="dialog"],.modal-overlay,.modal-backdrop,.modal')||el.closest('#modal-root > *');
  if(modal){modal.style.setProperty('z-index','15000','important');let p=modal.parentElement;while(p&&p!==document.body){const z=Number(getComputedStyle(p).zIndex);if(z>0&&z<15000)p.style.setProperty('z-index','15000','important');p=p.parentElement}}
 });
}
let scheduled=false;
function run(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;notices();online()})}
function start(){run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();