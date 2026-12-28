(()=>{
'use strict';
let db=null, rows=[], adminRows=[], current=null, dashboardSnapshot=null, busy=false, isAdmin=false;
const root=()=>document.getElementById('page-content');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
function clean(html){
 const t=document.createElement('template');t.innerHTML=html||'';
 const allowed=new Set(['SPAN','P','DIV','BR','B','STRONG','I','EM','U','S','UL','OL','LI','H2','H3','BLOCKQUOTE']);
 function walk(node){for(const el of [...node.children]){if(!allowed.has(el.tagName)){el.replaceWith(document.createTextNode(el.textContent));continue}const color=el.style?.color;for(const a of [...el.attributes])el.removeAttribute(a.name);if(color&&/^(#[0-9a-f]{3,6}|rgb\\([0-9, ]+\\))$/i.test(color))el.style.color=color;walk(el)}}
 walk(t.content);return t.innerHTML;
}
function active(page){return !!document.querySelector('.nav-item.is-active[data-page="'+page+'"]')}
function message(el,text){if(el)el.textContent=text}
async function refresh(){
 if(!db||busy)return;busy=true;
 try{
  const result=await db.from('platform_news').select('*').order('created_at',{ascending:false});
  if(result.error)throw result.error;
  adminRows=isAdmin?(result.data||[]):[];rows=(result.data||[]).filter(n=>n.published);render();
 }catch(e){console.error('[Notícias]',e);const m=document.querySelector('#lqe-news-status');message(m,'Não foi possível carregar as notícias.')}
 finally{busy=false}
}
function renderDashboard(){
 const r=root();if(!r||!active('dashboard')||dashboardSnapshot!==null)return;
 const section=r.querySelector('.clinic-news-section');if(!section)return;
 section.dataset.managed='true';
 const heading=section.querySelector('.clinic-news-heading'),grid=section.querySelector('.clinic-news-grid');if(!heading||!grid)return;
 const items=isAdmin?adminRows:rows, signature=JSON.stringify([isAdmin,items]);
 if(section.dataset.signature===signature)return;section.dataset.signature=signature;
 if(isAdmin&&!heading.querySelector('[data-news-new]'))heading.insertAdjacentHTML('beforeend','<button type="button" class="button button-primary" data-news-new>＋ Criar notícia</button>');
 grid.innerHTML=items.length?items.map(n=>'<div style="position:relative"><button type="button" class="clinic-news-card" data-managed-news="'+esc(n.id)+'"><div class="clinic-news-image" style="background-image:url(&quot;'+esc(safeURL(n.image_url))+'&quot;)"><span class="clinic-news-category" '+tagStyle(n)+'>'+esc(n.category)+'</span><strong>'+esc(n.title)+'</strong></div><div class="clinic-news-copy"><p>'+esc(n.subtitle)+'</p><span class="clinic-news-open">'+(n.published?'Saiba mais':'Rascunho')+'</span></div></button>'+(isAdmin?'<div style="position:absolute;top:8px;right:8px;display:flex;gap:5px"><button type="button" data-news-edit="'+esc(n.id)+'" title="Editar notícia" aria-label="Editar notícia" style="border:0;border-radius:8px;background:var(--ds-surface);padding:8px;cursor:pointer">✎</button><button type="button" data-news-delete="'+esc(n.id)+'" title="Remover notícia" aria-label="Remover notícia" style="border:0;border-radius:8px;background:var(--ds-surface);padding:8px;cursor:pointer">🗑</button></div>':'')+'</div>').join(''):'<p id="lqe-news-status">Nenhuma notícia publicada no momento.</p>';
}
const tagStyle=n=>{const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:d;return 'style="--tag-fg:'+hex(n.category_color,'var(--ds-button-text)')+';--tag-bg:'+hex(n.category_bg_color,'var(--ds-brand)')+'"'};
function openNews(id){
 const r=root(),n=(isAdmin?adminRows:rows).find(x=>x.id===id);if(!r||!n)return;
 dashboardSnapshot=r.innerHTML;r.querySelectorAll('.lqe-clinic-birthdays').forEach(el=>el.remove());
 r.innerHTML='<article class="clinic-news-detail"><button type="button" class="clinic-news-back" data-managed-back>← Voltar à visão clínica</button><header class="clinic-news-detail-hero" style="background-image:url(&quot;'+esc(safeURL(n.image_url))+'&quot;)"><div><span '+tagStyle(n)+'>'+esc(n.category)+'</span><h1>'+esc(n.title)+'</h1></div></header><div class="clinic-news-detail-body">'+clean(n.body_html)+'</div></article>';
 window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('lqe-news-overlay'))closeEditor()});
function closeEditor(){document.getElementById('lqe-news-overlay')?.remove();current=null}
function editorHost(){
 let overlay=document.getElementById('lqe-news-overlay');
 if(!overlay){overlay=document.createElement('div');overlay.id='lqe-news-overlay';overlay.dataset.noRichText='true';overlay.style.cssText='position:fixed;inset:0;background:var(--ds-overlay);z-index:10000;display:grid;place-items:center;padding:16px';overlay.innerHTML='<div role="dialog" aria-modal="true" aria-label="Editor de notícias" style="background:var(--ds-surface);color:var(--ds-text-secondary);border-radius:16px;padding:20px;width:min(650px,100%);max-height:90vh;overflow:auto"><div id="lqe-news-editor"></div></div>';document.body.appendChild(overlay)}
 return overlay.querySelector('#lqe-news-editor');
}
function edit(id){
 current=adminRows.find(n=>n.id===id)||{title:'',subtitle:'',category:'NOVIDADES',image_url:'',body_html:'',published:false};
 if(!isAdmin)return;const host=editorHost();
 host.innerHTML='<style>#lqe-news-form{border:0!important;padding:0!important;margin:0!important;gap:16px!important;font-family:inherit}#lqe-news-form h3{font-size:24px;margin:0;color:var(--ds-title)}#lqe-news-form label{display:grid;gap:6px;font-size:13px;font-weight:600;color:var(--ds-text-secondary)}#lqe-news-form .input,#lqe-news-form input[type=text],#lqe-news-form input:not([type]){width:100%;box-sizing:border-box;border:1px solid var(--ds-border-color);border-radius:10px;padding:11px;background:var(--ds-surface-soft)}#lqe-news-form .lqe-news-toolbar{background:var(--ds-surface-soft);padding:8px;border-radius:10px}#lqe-news-form .lqe-news-toolbar button{border:1px solid var(--ds-border-color);background:var(--ds-surface);border-radius:7px;padding:8px 13px;cursor:pointer}#lqe-news-content{min-height:220px!important;background:var(--ds-surface-soft);border-color:var(--ds-border-color)!important}#lqe-news-form .lqe-news-actions{display:flex;justify-content:flex-end;gap:10px;border-top:1px solid var(--ds-border-color);padding-top:16px}#lqe-news-form .lqe-news-publish{display:flex;align-items:center;gap:8px;background:var(--ds-success-soft);padding:12px;border-radius:10px}#lqe-news-form input[type=file]{padding:12px;background:var(--ds-surface-soft);border:1px dashed var(--ds-border-strong);border-radius:10px}#lqe-news-overlay [role=dialog]{width:min(760px,100%)!important;padding:28px!important;border-radius:22px!important;box-shadow:var(--ds-modal-shadow)}</style><form id="lqe-news-form" style="display:grid;gap:12px;margin-top:20px;padding:16px;border:1px solid var(--ds-border-color);border-radius:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div><small style="color:var(--ds-brand)">COMUNICAÇÃO · LEGADO</small><h3>'+(current.id?'Editar notícia':'Criar notícia')+'</h3><p style="color:var(--ds-muted);margin:5px 0 0">Compartilhe novidades com os profissionais da plataforma.</p></div><button type="button" data-news-cancel style="border:0;background:var(--ds-surface-soft);border-radius:50%;width:36px;height:36px;cursor:pointer">✕</button></div><label>Título<input class="input" name="title" required value="'+esc(current.title)+'"></label><label>Descrição curta<input class="input" name="subtitle" value="'+esc(current.subtitle)+'"></label><label>Categoria<input class="input" name="category" value="'+esc(current.category)+'"></label><div style="display:flex;gap:16px"><label>Cor da letra da tag<input type="color" name="category_color" value="'+esc(current.category_color||'#ffffff')+'"></label><label>Cor do fundo da tag<input type="color" name="category_bg_color" value="'+esc(current.category_bg_color||'#62458a')+'"></label></div><label>Foto de capa<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label><div class="lqe-news-toolbar" style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" data-news-format="bold"><b>B</b></button><button type="button" data-news-format="italic"><i>I</i></button><button type="button" data-news-format="underline"><u>S</u></button><button type="button" data-news-format="insertUnorderedList">Lista</button><label style="display:flex;align-items:center;gap:6px;font-size:12px">Cor do texto <input type="color" data-news-color value="#49445a" style="width:32px;height:30px;border:0;padding:0;background:none;cursor:pointer"></label></div><label>Conteúdo</label><div id="lqe-news-content" contenteditable="true" role="textbox" aria-label="Conteúdo da notícia" style="min-height:160px;border:1px solid var(--ds-border-color);border-radius:8px;padding:12px">'+clean(current.body_html)+'</div><label class="lqe-news-publish"><input type="checkbox" name="published" '+(current.published?'checked':'')+'> Publicar notícia</label><div class="lqe-news-actions"><button class="button button-secondary" type="button" data-news-cancel>Cancelar</button><button class="button button-primary" type="submit">Salvar notícia</button></div><p id="lqe-news-error" role="alert"></p></form>';
 host.querySelector('input[name=title]')?.focus();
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
  const payload={title:String(data.get('title')).trim(),subtitle:String(data.get('subtitle')).trim(),category:String(data.get('category')).trim()||'NOVIDADES',category_color:data.get('category_color'),category_bg_color:data.get('category_bg_color'),image_url:image,body_html:clean(document.getElementById('lqe-news-content').innerHTML),published:data.has('published'),updated_at:new Date().toISOString()};
  if(!payload.title)throw new Error('Informe o título.');
  const result=current.id?await db.from('platform_news').update(payload).eq('id',current.id).select():await db.from('platform_news').insert(payload).select();
  if(result.error)throw result.error;if(!result.data?.length)throw new Error('A notícia não foi salva. Verifique a permissão administrativa.');
  const saved=result.data[0];adminRows=current.id?adminRows.map(n=>n.id===saved.id?saved:n):[saved,...adminRows];rows=adminRows.filter(n=>n.published);closeEditor();renderDashboard();await refresh();
 }catch(e){message(err,e.message||'Erro ao salvar.')}
}
document.addEventListener('click',e=>{
 const card=e.target.closest('[data-managed-news]');if(card){e.preventDefault();e.stopImmediatePropagation();openNews(card.dataset.managedNews);return}
 if(e.target.closest('[data-managed-back]')){e.preventDefault();e.stopImmediatePropagation();if(dashboardSnapshot!==null){root().innerHTML=dashboardSnapshot;dashboardSnapshot=null;renderDashboard()}return}
 if(e.target.closest('[data-news-new]')){e.preventDefault();e.stopImmediatePropagation();edit();return}
 const ed=e.target.closest('[data-news-edit]');if(ed){e.preventDefault();e.stopImmediatePropagation();edit(ed.dataset.newsEdit);return}
 const del=e.target.closest('[data-news-delete]');if(del&&isAdmin&&confirm('Excluir esta notícia?')){db.from('platform_news').delete().eq('id',del.dataset.newsDelete).select().then(r=>{if(r.error||!r.data?.length)alert('Não foi possível excluir a notícia.');else refresh()});return}
 const fmt=e.target.closest('[data-news-format]');if(fmt){document.getElementById('lqe-news-content').focus();document.execCommand(fmt.dataset.newsFormat,false,null);return}
 if(e.target.closest('[data-news-cancel]'))closeEditor();
 if(e.target.closest('.nav-item[data-page="dashboard"]')){dashboardSnapshot=null;setTimeout(()=>{render();refresh();},100)}

},true);
document.addEventListener('input',e=>{if(e.target.matches('[data-news-color]')){document.execCommand('foreColor',false,e.target.value);document.getElementById('lqe-news-content')?.focus();}},true);
document.addEventListener('submit',e=>{if(e.target.id==='lqe-news-form'){e.preventDefault();save(e.target)}},true);
function render(){renderDashboard();document.dispatchEvent(new Event('lqe:platform-news-updated'))}
async function init(){if(!window.lqeNewsDb||db)return;db=window.lqeNewsDb;const style=document.createElement('style');style.textContent='#workspace .clinic-news-detail-hero h1{color:var(--ds-button-text)!important;text-shadow:var(--ds-text-shadow)!important}#workspace .clinic-news-detail-hero span,.clinic-news-category{color:var(--tag-fg,var(--ds-button-text))!important;background:var(--tag-bg,#7042a6)!important}#workspace .clinic-news-detail-hero:after{background:var(--ds-news-hero-overlay)!important}';document.head.appendChild(style);const r=root();if(r)new MutationObserver(render).observe(r,{childList:true,subtree:true});try{const role=await db.rpc('is_master_account');isAdmin=!role.error&&role.data===true}catch{isAdmin=false}refresh()}
window.addEventListener('lqe-news-db-ready',init);init();
})();