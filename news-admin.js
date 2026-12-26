(()=>{
'use strict';
let db=null, rows=[], adminRows=[], current=null, dashboardSnapshot=null, busy=false;
const root=()=>document.getElementById('page-content');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
function clean(html){
 const t=document.createElement('template');t.innerHTML=html||'';
 const allowed=new Set(['P','DIV','BR','B','STRONG','I','EM','U','S','UL','OL','LI','H2','H3','BLOCKQUOTE']);
 function walk(node){for(const el of [...node.children]){if(!allowed.has(el.tagName)){el.replaceWith(document.createTextNode(el.textContent));continue}for(const a of [...el.attributes])el.removeAttribute(a.name);walk(el)}}
 walk(t.content);return t.innerHTML;
}
function active(page){return !!document.querySelector('.nav-item.is-active[data-page="'+page+'"]')}
function message(el,text){if(el)el.textContent=text}
async function refresh(){
 if(!db||busy)return;busy=true;
 try{
  const result=await db.from('platform_news').select('*').eq('published',true).order('created_at',{ascending:false});
  if(result.error)throw result.error;rows=result.data||[];
  if(active('admin')){const all=await db.from('platform_news').select('*').order('created_at',{ascending:false});if(all.error)throw all.error;adminRows=all.data||[]}
  render();if(active('admin'))renderList();
 }catch(e){console.error('[Notícias]',e);const m=document.querySelector('#lqe-news-status');message(m,'Não foi possível carregar as notícias.')}
 finally{busy=false}
}
function renderDashboard(){
 const r=root();if(!r||!active('dashboard')||dashboardSnapshot!==null)return;
 const section=r.querySelector('.clinic-news-section');if(!section||section.dataset.managed==='true')return;
 section.dataset.managed='true';
 const heading=section.querySelector('.clinic-news-heading');if(!heading)return;
 const grid=section.querySelector('.clinic-news-grid');if(!grid)return;
 grid.innerHTML=rows.length?rows.map(n=>'<button type="button" class="clinic-news-card" data-managed-news="'+esc(n.id)+'"><div class="clinic-news-image" style="background-image:url(&quot;'+esc(safeURL(n.image_url))+'&quot;)"><span class="clinic-news-category">'+esc(n.category)+'</span><strong>'+esc(n.title)+'</strong></div><div class="clinic-news-copy"><p>'+esc(n.subtitle)+'</p><span class="clinic-news-open">Saiba mais</span></div></button>').join(''):'<p id="lqe-news-status">Nenhuma notícia publicada no momento.</p>';
}
function openNews(id){
 const r=root(),n=rows.find(x=>x.id===id);if(!r||!n)return;
 dashboardSnapshot=r.innerHTML;
 r.innerHTML='<article class="clinic-news-detail"><button type="button" class="clinic-news-back" data-managed-back>← Voltar à visão clínica</button><header class="clinic-news-detail-hero" style="background-image:url(&quot;'+esc(safeURL(n.image_url))+'&quot;)"><div><span>'+esc(n.category)+'</span><h1>'+esc(n.title)+'</h1></div></header><div class="clinic-news-detail-body">'+clean(n.body_html)+'</div></article>';
 window.scrollTo({top:0,behavior:'smooth'});
}
function renderAdmin(){
 const r=root();if(!r||!active('admin'))return;
 if(document.getElementById('lqe-news-admin'))return;
 const s=document.createElement('section');s.id='lqe-news-admin';s.className='panel master-admin-panel';s.dataset.noRichText='true';
 s.innerHTML='<header class="panel-header"><div><h2>Notícias</h2><p>Publique e edite as novidades exibidas na visão clínica.</p></div><button type="button" class="button button-primary" data-news-new>+ Nova notícia</button></header><div id="lqe-news-list"><p>Carregando notícias…</p></div><div id="lqe-news-editor"></div>';
 r.appendChild(s);renderList();
}
function renderList(){
 const list=document.getElementById('lqe-news-list');if(!list)return;
 list.innerHTML=adminRows.length?adminRows.map(n=>'<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #e5e7eb">'+(safeURL(n.image_url)?'<img src="'+esc(safeURL(n.image_url))+'" alt="" style="width:70px;height:50px;object-fit:cover;border-radius:8px">':'')+'<div style="flex:1"><strong>'+esc(n.title)+'</strong><p style="margin:4px 0">'+(n.published?'Publicado':'Rascunho')+'</p></div><button type="button" class="button button-secondary" data-news-edit="'+esc(n.id)+'">Editar</button><button type="button" class="button button-secondary" data-news-delete="'+esc(n.id)+'">Excluir</button></div>').join(''):'<p>Nenhuma notícia cadastrada.</p>';
}
function edit(id){
 current=adminRows.find(n=>n.id===id)||{title:'',subtitle:'',category:'NOVIDADES',image_url:'',body_html:'',published:false};
 const host=document.getElementById('lqe-news-editor');if(!host)return;
 host.innerHTML='<form id="lqe-news-form" style="display:grid;gap:12px;margin-top:20px;padding:16px;border:1px solid #ddd;border-radius:12px"><h3>'+(current.id?'Editar notícia':'Nova notícia')+'</h3><label>Título<input class="input" name="title" required value="'+esc(current.title)+'"></label><label>Descrição curta<input class="input" name="subtitle" value="'+esc(current.subtitle)+'"></label><label>Categoria<input class="input" name="category" value="'+esc(current.category)+'"></label><label>Foto de capa<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label><div class="lqe-news-toolbar" style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" data-news-format="bold"><b>B</b></button><button type="button" data-news-format="italic"><i>I</i></button><button type="button" data-news-format="underline"><u>S</u></button><button type="button" data-news-format="insertUnorderedList">Lista</button></div><label>Conteúdo</label><div id="lqe-news-content" contenteditable="true" role="textbox" aria-label="Conteúdo da notícia" style="min-height:160px;border:1px solid #ccc;border-radius:8px;padding:12px">'+clean(current.body_html)+'</div><label><input type="checkbox" name="published" '+(current.published?'checked':'')+'> Publicar notícia</label><div style="display:flex;gap:8px"><button class="button button-primary" type="submit">Salvar notícia</button><button class="button button-secondary" type="button" data-news-cancel>Cancelar</button></div><p id="lqe-news-error" role="alert"></p></form>';
 host.scrollIntoView({behavior:'smooth',block:'nearest'});
}
async function save(form){
 const err=form.querySelector('#lqe-news-error');message(err,'Salvando…');
 const data=new FormData(form);let image=current.image_url||null;
 const file=data.get('image');
 try{
  if(file&&file.size){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)throw new Error('Escolha uma imagem JPG, PNG ou WebP de até 5 MB.');
   const path=crypto.randomUUID()+'.'+({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type]);
   const upload=await db.storage.from('news-images').upload(path,file,{contentType:file.type});if(upload.error)throw upload.error;
   image=db.storage.from('news-images').getPublicUrl(path).data.publicUrl;
  }
  const payload={title:String(data.get('title')).trim(),subtitle:String(data.get('subtitle')).trim(),category:String(data.get('category')).trim()||'NOVIDADES',image_url:image,body_html:clean(document.getElementById('lqe-news-content').innerHTML),published:data.has('published'),updated_at:new Date().toISOString()};
  if(!payload.title)throw new Error('Informe o título.');
  const result=current.id?await db.from('platform_news').update(payload).eq('id',current.id).select():await db.from('platform_news').insert(payload).select();
  if(result.error)throw result.error;if(!result.data?.length)throw new Error('A notícia não foi salva. Verifique a permissão administrativa.');
  current=null;document.getElementById('lqe-news-editor').innerHTML='';await refresh();
 }catch(e){message(err,e.message||'Erro ao salvar.')}
}
document.addEventListener('click',e=>{
 const card=e.target.closest('[data-managed-news]');if(card){e.preventDefault();e.stopImmediatePropagation();openNews(card.dataset.managedNews);return}
 if(e.target.closest('[data-managed-back]')){e.preventDefault();e.stopImmediatePropagation();if(dashboardSnapshot!==null){root().innerHTML=dashboardSnapshot;dashboardSnapshot=null;renderDashboard()}return}
 if(e.target.closest('[data-news-new]')){edit();return}
 const ed=e.target.closest('[data-news-edit]');if(ed){edit(ed.dataset.newsEdit);return}
 const del=e.target.closest('[data-news-delete]');if(del&&confirm('Excluir esta notícia?')){db.from('platform_news').delete().eq('id',del.dataset.newsDelete).select().then(r=>{if(r.error||!r.data?.length)alert('Não foi possível excluir a notícia.');else refresh()});return}
 const fmt=e.target.closest('[data-news-format]');if(fmt){document.getElementById('lqe-news-content').focus();document.execCommand(fmt.dataset.newsFormat,false,null);return}
 if(e.target.closest('[data-news-cancel]')){document.getElementById('lqe-news-editor').innerHTML='';current=null}
 if(e.target.closest('.nav-item[data-page="dashboard"]')){dashboardSnapshot=null;setTimeout(()=>{render();refresh();},100)}
 if(e.target.closest('.nav-item[data-page="admin"]'))setTimeout(()=>{render();refresh()},100);
},true);
document.addEventListener('submit',e=>{if(e.target.id==='lqe-news-form'){e.preventDefault();save(e.target)}},true);
function render(){renderDashboard();renderAdmin()}
function init(){if(!window.lqeNewsDb||db)return;db=window.lqeNewsDb;const r=root();if(r)new MutationObserver(render).observe(r,{childList:true,subtree:true});refresh()}
window.addEventListener('lqe-news-db-ready',init);init();
})();