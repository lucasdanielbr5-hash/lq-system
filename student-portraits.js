/* Fotos 3x4 nas listas de alunos e fila de espera. */
(() => {
  const variants = [
    {id:'neutral', label:'Avatar neutro', bg:'#e8eef7', hair:'#59463d', shirt:'#557da8'},
    {id:'boy', label:'Menino', bg:'#e5efff', hair:'#49382f', shirt:'#3976bc'},
    {id:'cap', label:'Menino com boné', bg:'#e3f4ed', hair:'#3c3029', shirt:'#238a78', cap:'#286b65'},
    {id:'girl', label:'Menina', bg:'#fceaf0', hair:'#54382d', shirt:'#bd6587'},
    {id:'bow', label:'Menina com laço', bg:'#fff0e4', hair:'#684333', shirt:'#d9788f', bow:'#e84d83'},
    {id:'princess', label:'Princesa', bg:'#f1e9ff', hair:'#593d2e', shirt:'#9365c7', crown:true}
  ];
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function portrait(v){
    const longHair=['girl','bow','princess'].includes(v.id);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 128"><rect width="96" height="128" fill="'+v.bg+'"/><circle cx="48" cy="48" r="39" fill="#fff" opacity=".26"/><path d="M7 128 Q8 98 30 94 L48 91 66 94 Q88 98 89 128Z" fill="'+v.shirt+'"/><path d="M39 78h18v19q-9 11-18 0Z" fill="#dca57f"/>'+(longHair?'<path d="M22 48Q18 15 48 13Q79 15 75 49L72 94Q64 99 60 92H36Q28 99 24 94Z" fill="'+v.hair+'"/>':'')+'<ellipse cx="48" cy="53" rx="24" ry="29" fill="#edb992"/><path d="M24 48Q19 17 48 16Q77 17 72 48Q63 34 49 32Q39 43 24 48Z" fill="'+v.hair+'"/><ellipse cx="39" cy="54" rx="2.2" ry="2.7" fill="#49352e"/><ellipse cx="57" cy="54" rx="2.2" ry="2.7" fill="#49352e"/><path d="M48 55l-2 8 4 1" fill="none" stroke="#c78d6c" stroke-width="1.3" stroke-linecap="round"/><path d="M41 70Q48 76 55 70" fill="none" stroke="#a94f52" stroke-width="2" stroke-linecap="round"/><circle cx="34" cy="64" r="3" fill="#e58d8b" opacity=".45"/><circle cx="62" cy="64" r="3" fill="#e58d8b" opacity=".45"/>'+(v.cap?'<path d="M20 39Q20 10 48 10Q73 10 76 39Z" fill="'+v.cap+'"/><path d="M43 37Q66 32 84 43Q62 46 43 40Z" fill="'+v.cap+'"/>':'')+(v.bow?'<path d="M64 22Q83 6 82 28Q68 35 64 25Q53 35 52 16Q60 11 64 22Z" fill="'+v.bow+'"/><circle cx="65" cy="24" r="4" fill="#f5a3c1"/>':'')+(v.crown?'<path d="M28 23L26 10 39 17 48 5 57 17 70 10 68 23Z" fill="#f3c95f" stroke="#c79834" stroke-width="1.5"/><circle cx="48" cy="17" r="2" fill="#ae6bcb"/>':'')+'</svg>';
  }
  variants.forEach(v=>v.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portrait(v)));
  const style=document.createElement('style');
  style.textContent='#workspace #page-content .student-table .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .avatar-student{width:64px!important;height:84px!important;min-width:64px!important;flex:0 0 64px!important;border-radius:9px!important;overflow:hidden!important;position:relative;box-shadow:0 2px 7px #172d2520;border:1px solid #dce5df;cursor:pointer}#workspace #page-content .student-table .student-table-avatar img,#workspace #page-content.lqe-waitlist-readable .student-table-avatar img,#workspace #page-content.lqe-waitlist-readable .avatar-student img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;position:absolute;inset:0}#workspace #page-content .student-table tbody td,#workspace #page-content.lqe-waitlist-readable tbody td{padding-top:12px!important;padding-bottom:12px!important;vertical-align:middle}#workspace #page-content .student-table .student-ident,#workspace #page-content.lqe-waitlist-readable .student-ident{gap:14px!important;min-height:84px!important}#workspace #page-content .lqe-portrait-picker{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:14px}#workspace #page-content .lqe-portrait-picker button{background:transparent;border:0;cursor:pointer;padding:3px;display:grid;gap:5px;justify-items:center;color:inherit;font:inherit}#workspace #page-content .lqe-portrait-picker img{width:60px;height:80px;border-radius:8px;object-fit:cover}';
  document.head.appendChild(style);
  let current=null;
  function storageKey(row,name){
    const id=row.dataset.id||row.dataset.studentId||row.dataset.waitlistId||row.querySelector('[data-id]')?.dataset.id||name;
    return 'lqe-portrait-v1:'+document.querySelector('#page-content')?.classList.contains('lqe-waitlist-readable')+':'+id;
  }
  function apply(avatar,row){
    if(avatar.querySelector('img:not([data-lqe-generated])')) return;
    const name=row.querySelector('.student-ident strong,td strong')?.textContent.trim()||row.querySelector('td')?.textContent.trim()||'Aluno';
    const key=storageKey(row,name);
    let id='neutral'; try{id=localStorage.getItem(key)||id}catch(e){}
    const v=variants.find(x=>x.id===id)||variants[0];
    let img=avatar.querySelector('img[data-lqe-generated]');
    if(!img){img=document.createElement('img');img.dataset.lqeGenerated='1';img.alt='';avatar.appendChild(img);}
    if(img.getAttribute('src')!==v.src)img.src=v.src;
    if(!avatar.dataset.lqePortraitKey){
      avatar.dataset.lqePortraitKey=key;
      avatar.title='Escolher avatar de '+name;
      avatar.tabIndex=0;avatar.setAttribute('role','button');avatar.setAttribute('aria-label',avatar.title);
      const open=e=>{e.preventDefault();e.stopPropagation();show(avatar,key,name);};
      avatar.addEventListener('click',open);avatar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e);});
    }
  }
  function show(avatar,key,name){
    if(current)current.remove();
    const dialog=document.createElement('dialog');current=dialog;
    dialog.style.cssText='border:0;border-radius:18px;padding:20px;max-width:min(92vw,560px);box-shadow:0 15px 60px #0004;color:inherit;background:var(--surface,#fff)';
    dialog.innerHTML='<h3 style="margin:0;text-align:center">Escolha o avatar</h3><p style="text-align:center;margin:8px 0">'+esc(name)+'</p><div class="lqe-portrait-picker"></div><div style="text-align:center"><button type="button" data-close>Fechar</button></div>';
    const list=dialog.querySelector('.lqe-portrait-picker');
    variants.forEach(v=>{const b=document.createElement('button');b.type='button';b.innerHTML='<img alt="" src="'+v.src+'"><span>'+esc(v.label)+'</span>';b.onclick=()=>{try{localStorage.setItem(key,v.id)}catch(e){}const img=avatar.querySelector('img[data-lqe-generated]');if(img)img.src=v.src;dialog.close();};list.appendChild(b);});
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{dialog.remove();current=null;avatar.focus()});
    document.body.appendChild(dialog);dialog.showModal();
  }
  function scan(){
    const root=document.querySelector('#page-content');if(!root)return;
    const students=root.querySelectorAll('.student-table .student-ident');
    students.forEach(ident=>{let avatar=ident.querySelector('.student-table-avatar,.avatar-student,.student-photo-avatar');if(!avatar){avatar=document.createElement('span');avatar.className='student-table-avatar';ident.prepend(avatar);}apply(avatar,ident.closest('tr')||ident);});
    if(root.classList.contains('lqe-waitlist-readable')||document.querySelector('#sidebar .nav-item[data-page="waitlist"].active')){
      root.querySelectorAll('tbody tr').forEach(row=>{const ident=row.querySelector('.student-ident')||row.querySelector('td');if(!ident)return;let avatar=ident.querySelector('.student-table-avatar,.avatar-student,.student-photo-avatar');if(!avatar){avatar=document.createElement('span');avatar.className='student-table-avatar';ident.prepend(avatar);}apply(avatar,row);});
    }
  }
  let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;scan()})}
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',schedule,true);schedule();
})();