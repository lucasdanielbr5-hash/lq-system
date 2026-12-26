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
  style.textContent='#workspace #page-content .student-table .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .avatar-student{width:72px!important;height:96px!important;min-width:72px!important;flex:0 0 72px!important;border-radius:9px!important;overflow:hidden!important;position:relative;box-shadow:0 2px 7px #172d2520;border:1px solid #dce5df;cursor:pointer}#workspace #page-content .student-table .student-table-avatar img,#workspace #page-content.lqe-waitlist-readable .student-table-avatar img,#workspace #page-content.lqe-waitlist-readable .avatar-student img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;position:absolute;inset:0}#workspace #page-content .student-table tbody td,#workspace #page-content.lqe-waitlist-readable tbody td{padding-top:12px!important;padding-bottom:12px!important;vertical-align:middle}#workspace #page-content .student-table .student-ident,#workspace #page-content.lqe-waitlist-readable .student-ident{gap:14px!important;min-height:96px!important}.lqe-portrait-picker{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:14px}.lqe-portrait-picker button{background:transparent;border:0;cursor:pointer;padding:3px;display:grid;gap:5px;justify-items:center;color:inherit;font:inherit}.lqe-portrait-picker img{width:60px;height:80px;border-radius:8px;object-fit:cover}';
  document.head.appendChild(style);
  let current=null;
  const records={students:[],waitlist:[]}, pending=new Set();
  const db=()=>window.lqeNewsDb;
  const tableFor=()=>document.querySelector('#page-content')?.classList.contains('lqe-waitlist-readable')?'waitlist':'students';
  async function load(t){if(!db()||pending.has(t))return;pending.add(t);const {data,error}=await db().from(t).select('id,name,avatar_key');if(!error){records[t]=data||[];schedule();}}
  function recordFor(t,row,name){const id=row.dataset.id||row.dataset.studentId||row.dataset.waitlistId||row.querySelector('[data-id]')?.dataset.id;const direct=records[t].find(x=>x.id===id);if(direct)return direct;const matches=records[t].filter(x=>String(x.name).trim().toLowerCase()===name.trim().toLowerCase());return matches.length===1?matches[0]:null;}
  const layout=document.createElement('style');
  layout.textContent=`
  /* Lista de cadastro: linhas contínuas, sem transformar cada aluno em card. */
  #workspace #page-content .student-table,
  #workspace #page-content table.data-table,
  #workspace #page-content.lqe-waitlist-readable .waitlist-table,
  #workspace #page-content.lqe-waitlist-readable .data-table{width:100%;min-width:760px;border-collapse:collapse;text-align:left}
  #workspace #page-content .student-table thead th,
  #workspace #page-content table.data-table thead th,
  #workspace #page-content.lqe-waitlist-readable thead th{padding:13px 15px;background:#f7f9f7;border-bottom:1px solid #e4ebe5;color:#78857c;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
  #workspace #page-content .student-table tbody tr,
  #workspace #page-content table.data-table tbody tr,
  #workspace #page-content.lqe-waitlist-readable tbody tr{background:#fff;transition:background .15s ease}
  #workspace #page-content .student-table tbody tr:hover,
  #workspace #page-content table.data-table tbody tr:hover,
  #workspace #page-content.lqe-waitlist-readable tbody tr:hover{background:#f8fbf8}
  #workspace #page-content .student-table tbody td,
  #workspace #page-content table.data-table tbody td,
  #workspace #page-content.lqe-waitlist-readable tbody td{padding:12px 15px;border-bottom:1px solid #edf1ed;vertical-align:middle;font-size:12px}
  #workspace #page-content .student-table tbody tr:last-child td,
  #workspace #page-content table.data-table tbody tr:last-child td,
  #workspace #page-content.lqe-waitlist-readable tbody tr:last-child td{border-bottom:0}
  #workspace #page-content .student-table .student-ident,
  #workspace #page-content table.data-table tbody td:first-child .student-ident,
  #workspace #page-content.lqe-waitlist-readable .student-ident{display:flex;align-items:center;gap:14px;min-width:230px;max-width:none;min-height:96px;overflow:visible}
  #workspace #page-content .student-table .student-table-avatar,
  #workspace #page-content table.data-table tbody td:first-child .student-table-avatar,
  #workspace #page-content.lqe-waitlist-readable .student-table-avatar,
  #workspace #page-content.lqe-waitlist-readable .avatar-student{width:72px!important;height:96px!important;min-width:72px!important;flex:0 0 72px!important;border-radius:8px!important;overflow:hidden!important;border:1px solid #e0e8e1;box-shadow:0 2px 6px #172d2514;cursor:pointer}
  #workspace #page-content .student-table .student-table-avatar img,
  #workspace #page-content table.data-table tbody td:first-child .student-table-avatar img,
  #workspace #page-content.lqe-waitlist-readable .student-table-avatar img,
  #workspace #page-content.lqe-waitlist-readable .avatar-student img{width:100%!important;height:100%!important;object-fit:cover!important;position:absolute;inset:0}
  #workspace #page-content .student-table .student-ident strong,
  #workspace #page-content table.data-table tbody td:first-child .student-ident strong,
  #workspace #page-content.lqe-waitlist-readable .student-ident strong{font-size:13px!important;max-width:none!important;white-space:normal!important}
  .lqe-list-search{display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:12px 14px;border:1px solid #e2e9e3;border-radius:12px;background:#fff}
  .lqe-list-search input{width:100%;min-width:0;min-height:40px;padding:9px 12px;border:1px solid #e0e8e1;border-radius:8px;background:#fbfcfb;color:#24372c;font:inherit;font-size:12px;outline:none}
  .lqe-list-search input:focus{border-color:#83aa8d;box-shadow:0 0 0 3px #42806618}
  .lqe-list-search-count{flex:0 0 auto;color:#718076;font-size:10px;white-space:nowrap}
  @media(max-width:760px){#workspace #page-content .student-table,#workspace #page-content.lqe-waitlist-readable .waitlist-table,#workspace #page-content.lqe-waitlist-readable .data-table{min-width:680px}.lqe-list-search{position:sticky;top:0;z-index:3}}
  `;
  document.head.appendChild(layout);
  const compact=document.createElement('style');
  compact.id='lqe-compact-student-list';
  compact.textContent=`
    /* Escala da referência: abas baixas, tabela leve e linhas compactas. */
    #workspace #page-content .student-table-avatar,#workspace #page-content .avatar-student{
      display:inline-flex!important;position:relative!important;flex:0 0 24px!important;width:24px!important;height:24px!important;min-width:24px!important;
      overflow:hidden!important;border:1px solid #e9ecea!important;border-radius:50%!important;background:#f1f4f2!important;box-shadow:none!important;cursor:pointer!important
    }
    #workspace #page-content .student-table-avatar img,#workspace #page-content .avatar-student img{
      display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;border-radius:50%!important
    }
    #workspace #page-content .student-ident{display:inline-flex!important;align-items:center!important;gap:7px!important;min-width:130px!important;min-height:0!important;max-width:none!important;padding:0!important;overflow:visible!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;text-align:left!important}
    #workspace #page-content .student-ident>span:last-child{display:flex!important;flex-direction:column!important;gap:1px!important;min-width:0!important}
    #workspace #page-content .student-ident strong{display:block!important;margin:0!important;padding:0!important;max-width:none!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:#303a34!important;font-size:10px!important;font-weight:650!important;line-height:1.25!important}
    #workspace #page-content .student-ident small{display:block!important;margin:0!important;color:#8a918c!important;font-size:8px!important;font-weight:400!important;line-height:1.25!important}
    #workspace #page-content .student-table,#workspace #page-content table.data-table{width:100%!important;min-width:700px!important;border-collapse:collapse!important;border-spacing:0!important;background:#fff!important}
    #workspace #page-content .student-table thead th,#workspace #page-content table.data-table thead th{height:25px!important;padding:5px 10px!important;background:#fafafa!important;border-bottom:1px solid #eeeeec!important;color:#858b87!important;font-size:8px!important;font-weight:650!important;letter-spacing:.025em!important;text-transform:uppercase!important;white-space:nowrap!important;text-align:left!important}
    #workspace #page-content .student-table tbody td,#workspace #page-content table.data-table tbody td{height:38px!important;padding:5px 10px!important;border-bottom:1px solid #f0f0ee!important;background:#fff!important;color:#535a55!important;font-size:9px!important;line-height:1.3!important;vertical-align:middle!important}
    #workspace #page-content .student-table tbody tr:hover td,#workspace #page-content table.data-table tbody tr:hover td{background:#fcfcfb!important}
    #workspace #page-content .student-table tbody tr:last-child td,#workspace #page-content table.data-table tbody tr:last-child td{border-bottom:0!important}
    #workspace #page-content .student-table td>strong,#workspace #page-content table.data-table td>strong{font-size:9px!important}
    #workspace #page-content .student-table td>small,#workspace #page-content table.data-table td>small{margin-top:1px!important;font-size:8px!important}
    #workspace #page-content .lqe-list-search{display:none!important}
    #workspace #page-content .lqe-student-table-shell{overflow:hidden!important;border:1px solid #ededeb!important;border-radius:10px!important;background:#fff!important;box-shadow:0 1px 3px rgba(25,35,28,.035)!important}
    #workspace #page-content .lqe-status-tabs-row th{height:29px!important;padding:3px 7px 0!important;background:#fff!important;border-bottom:1px solid #ededeb!important}
    #workspace #page-content .lqe-status-tabs{display:flex!important;align-items:stretch!important;gap:5px!important;overflow-x:auto!important;padding:0!important;background:#fff!important}
    #workspace #page-content .lqe-status-tab{display:flex!important;flex:1 1 0!important;min-width:0!important;align-items:center!important;justify-content:center!important;gap:3px!important;height:25px!important;min-height:25px!important;padding:0 7px!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:5px 5px 0 0!important;background:var(--lqe-tab-bg,#f8f8f7)!important;color:var(--lqe-tab-color,#858984)!important;font-size:8px!important;font-weight:650!important;line-height:1!important;white-space:nowrap!important;cursor:pointer!important}
    #workspace #page-content .lqe-status-tab.is-active{border-bottom-color:var(--lqe-tab-accent,#cf9565)!important;background:var(--lqe-tab-active-bg,#fff9f3)!important;color:var(--lqe-tab-accent,#ad774d)!important}
    #workspace #page-content .student-table .status-badge,#workspace #page-content table.data-table .status-badge,#workspace #page-content .student-table [data-lqe-status],#workspace #page-content table.data-table [data-lqe-status]{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:17px!important;padding:3px 7px!important;border:1px solid transparent!important;border-radius:5px!important;font-size:8px!important;font-weight:600!important;line-height:1.1!important;white-space:nowrap!important}
    #workspace #page-content .lqe-tone-green{background:#def3ed!important;border-color:#ccebe2!important;color:#398b78!important}
    #workspace #page-content .lqe-tone-yellow{background:#fbf3d8!important;border-color:#f1e7bd!important;color:#a78b37!important}
    #workspace #page-content .lqe-tone-red{background:#fbe8e8!important;border-color:#f0d1d1!important;color:#ad6969!important}
    #workspace #page-content .lqe-tone-blue{background:#e6f1fa!important;border-color:#d4e6f4!important;color:#5f91b8!important}
    #workspace #page-content .lqe-tone-neutral{background:#f0f1ef!important;border-color:#e5e7e4!important;color:#778079!important}
    @media(max-width:760px){#workspace #page-content .student-table,#workspace #page-content table.data-table{min-width:680px!important}#workspace #page-content .lqe-status-tab{min-width:72px!important;flex:0 0 auto!important}}
  `;
  document.head.appendChild(compact);

  function storageKey(row,name){
    const id=row.dataset.id||row.dataset.studentId||row.dataset.waitlistId||row.querySelector('[data-id]')?.dataset.id||name;
    return 'lqe-portrait-v1:'+document.querySelector('#page-content')?.classList.contains('lqe-waitlist-readable')+':'+id;
  }
  function apply(avatar,row){
    if(avatar.querySelector('img:not([data-lqe-generated])')) return;
    const name=row.querySelector('.student-ident strong,td strong')?.textContent.trim()||row.querySelector('td')?.textContent.trim()||'Aluno';
    const key=storageKey(row,name);
    const table=tableFor();const record=recordFor(table,row,name);let id=record?.avatar_key||'neutral';
    const v=variants.find(x=>x.id===id)||variants[0];
    let img=avatar.querySelector('img[data-lqe-generated]');
    if(!img){img=document.createElement('img');img.dataset.lqeGenerated='1';img.alt='';avatar.appendChild(img);}
    if(img.getAttribute('src')!==v.src)img.src=v.src;
    if(!avatar.dataset.lqePortraitKey){
      avatar.dataset.lqePortraitKey=key;
      avatar.title='Escolher avatar de '+name;
      avatar.tabIndex=0;avatar.setAttribute('role','button');avatar.setAttribute('aria-label',avatar.title);
      const open=e=>{e.preventDefault();e.stopPropagation();show(avatar,table,row,name);};
      avatar.addEventListener('click',open);avatar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e);});
    }
  }
  function show(avatar,table,row,name){
    if(current)current.remove();
    const dialog=document.createElement('dialog');current=dialog;
    dialog.style.cssText='border:0;border-radius:18px;padding:20px;max-width:min(92vw,560px);box-shadow:0 15px 60px #0004;color:inherit;background:var(--surface,#fff)';
    dialog.innerHTML='<h3 style="margin:0;text-align:center">Escolha o avatar</h3><p style="text-align:center;margin:8px 0">'+esc(name)+'</p><div class="lqe-portrait-picker"></div><div style="text-align:center"><button type="button" data-close>Fechar</button></div>';
    const list=dialog.querySelector('.lqe-portrait-picker');
    variants.forEach(v=>{const b=document.createElement('button');b.type='button';b.innerHTML='<img alt="" src="'+v.src+'"><span>'+esc(v.label)+'</span>';b.onclick=async()=>{const record=recordFor(table,row,name);if(!record||!db()){alert('Não foi possível identificar o cadastro. Recarregue a página.');return;}list.querySelectorAll('button').forEach(x=>x.disabled=true);const {data,error}=await db().from(table).update({avatar_key:v.id}).eq('id',record.id).select('id,avatar_key');list.querySelectorAll('button').forEach(x=>x.disabled=false);if(error||!data?.length){alert('Não foi possível salvar o avatar. Tente novamente.');return;}record.avatar_key=v.id;const img=avatar.querySelector('img[data-lqe-generated]');if(img)img.src=v.src;dialog.close();};list.appendChild(b);});
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{dialog.remove();current=null;avatar.focus()});
    document.body.appendChild(dialog);dialog.showModal();
  }
  function installSearch(root, table, tableName){
    const selector=tableName==='students'?'.student-table,table.data-table':'.waitlist-table,table.data-table';
    root.querySelectorAll(selector).forEach(tbl=>{
      if(tbl.dataset.lqeSearchReady==='1')return;
      tbl.dataset.lqeSearchReady='1';
      const bar=document.createElement('div');bar.className='lqe-list-search';
      const input=document.createElement('input');input.type='search';input.placeholder=tableName==='students'?'Pesquisar aluno pelo nome...':'Pesquisar na fila pelo nome...';input.setAttribute('aria-label',input.placeholder);
      const count=document.createElement('span');count.className='lqe-list-search-count';
      bar.append(input,count);tbl.parentNode.insertBefore(bar,tbl);
      const filter=()=>{const rows=Array.from(tbl.querySelectorAll('tbody tr'));const q=input.value.trim().toLocaleLowerCase('pt-BR');let visible=0;rows.forEach(row=>{const match=!q||row.textContent.toLocaleLowerCase('pt-BR').includes(q);row.hidden=!match;if(match)visible++;});count.textContent=visible+' de '+rows.length+' registro(s)';};
      input.addEventListener('input',filter);filter();
    });
  }
  function installStatusTabs(table, type){
    const head=table.tHead||table.querySelector('thead');
    if(!head)return;
    const shell=table.parentElement;
    if(shell)shell.classList.add('lqe-student-table-shell');
    if(head.querySelector('.lqe-status-tabs-row'))return;
    const rows=Array.from(table.querySelectorAll('tbody tr'));
    const statusFor=row=>{
      const cells=Array.from(row.cells||[]);
      const cell=cells.length>=2?cells[cells.length-2]:null;
      return String(cell?.innerText||'').replace(/\\s+/g,' ').trim()||'Sem situação';
    };
    const statuses=[...new Set(rows.map(statusFor))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const counts=new Map(statuses.map(status=>[status,rows.filter(row=>statusFor(row)===status).length]));
    const tr=document.createElement('tr');tr.className='lqe-status-tabs-row';
    const th=document.createElement('th');th.colSpan=Math.max(1,head.querySelectorAll('tr:last-child th, tr:last-child td').length||table.querySelectorAll('thead th').length);
    const nav=document.createElement('div');nav.className='lqe-status-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Filtrar por situação');
    const options=[{value:'__all__',label:'Todos',count:rows.length},...statuses.map(status=>({value:status,label:status,count:counts.get(status)}))];
    const toneFor=value=>{
      const v=String(value).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
      if(v==='todos'||v==='todas')return 'orange';
      if(/pago|ativa|ativo|aprovad|concluid|confirmad/.test(v))return 'green';
      if(/atras|vencid|inadimpl|cancelad|bloquead/.test(v))return 'red';
      if(/rascunho|draft|novo|nova|avaliacao/.test(v))return 'blue';
      if(/pendente|aguard|nao pago|unpaid|espera|fila/.test(v))return 'yellow';
      return 'neutral';
    };
    const palette={orange:['#fff8f1','#fdf2e8','#c98f60'],green:['#f2faf7','#eaf6f1','#65a28e'],yellow:['#fffaf0','#fbf4df','#c2a44e'],red:['#fff6f6','#f9eeee','#c78686'],blue:['#f4f9fd','#eaf3fa','#7ca6c8'],neutral:['#f8f9f8','#eff2ef','#8b968e']};
    const current=table.dataset.lqeStatusFilter||'__all__';
    const select=value=>{
      table.dataset.lqeStatusFilter=value;
      nav.querySelectorAll('button').forEach(button=>{
        const active=button.dataset.statusFilter===value;
        button.classList.toggle('is-active',active);button.setAttribute('aria-selected',String(active));
      });
      rows.forEach(item=>{item.hidden=value!=='__all__'&&statusFor(item)!==value;});
    };
    options.forEach(option=>{
      const button=document.createElement('button');button.type='button';button.className='lqe-status-tab';
      button.dataset.statusFilter=option.value;button.setAttribute('role','tab');
      const colors=palette[toneFor(option.label)];
      button.style.setProperty('--lqe-tab-bg',colors[0]);button.style.setProperty('--lqe-tab-active-bg',colors[1]);button.style.setProperty('--lqe-tab-accent',colors[2]);button.style.setProperty('--lqe-tab-color',colors[2]);
      button.textContent=option.label+' ('+option.count+')';
      button.addEventListener('click',()=>select(option.value));nav.appendChild(button);
    });
    th.appendChild(nav);tr.appendChild(th);head.insertBefore(tr,head.firstChild);select(current);
  }
  function scan(){
    const root=document.querySelector('#page-content');if(!root)return;
    const isWaitlist=root.classList.contains('lqe-waitlist-readable')||!!document.querySelector('#sidebar .nav-item.is-active[data-page="waitlist"]');
    const isStudents=!!document.querySelector('#sidebar .nav-item.is-active[data-page="students"],#sidebar .nav-item.is-active[data-page="alunos"]');
    if(!isWaitlist&&!isStudents)return;
    root.classList.toggle('lqe-waitlist-readable',isWaitlist);
    root.querySelectorAll('.lqe-list-search').forEach(el=>el.remove());
    const type=isWaitlist?'waitlist':'students';
    const selector=isWaitlist?'.waitlist-table,table.data-table':'.student-table,table.data-table';
    root.querySelectorAll(selector).forEach(table=>{
      table.querySelectorAll('tbody tr').forEach(row=>{
        const cells=Array.from(row.cells||[]);
        const statusCell=cells.length>=2?cells[cells.length-2]:null;
        if(statusCell){
          const v=String(statusCell.innerText||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
          const tone=/pago|ativa|ativo|aprovad|concluid|confirmad/.test(v)?'green':/atras|vencid|inadimpl|cancelad|bloquead/.test(v)?'red':/rascunho|draft|novo|avaliacao/.test(v)?'blue':/pendente|aguard|nao pago|unpaid|espera|fila/.test(v)?'yellow':'neutral';
          const badge=statusCell.querySelector('.status-badge,[class*="badge"]');
          if(badge)badge.classList.add('lqe-tone-'+tone);else statusCell.classList.add('lqe-tone-'+tone);
        }
        const cell=row.querySelector('td:first-child');if(!cell)return;
        let ident=cell.querySelector('.student-ident');
        if(!ident){
          const strong=cell.querySelector('strong');if(!strong)return;
          ident=document.createElement('span');ident.className='student-ident';
          const textWrap=document.createElement('span');
          const nodes=Array.from(cell.childNodes);
          nodes.forEach(node=>{if(node.nodeType===Node.ELEMENT_NODE&&node.matches('.student-table-avatar,.avatar-student'))return;textWrap.appendChild(node);});
          ident.appendChild(textWrap);cell.insertBefore(ident,cell.firstChild);
        }
        let avatar=ident.querySelector('.student-table-avatar,.avatar-student');
        if(!avatar){avatar=document.createElement('span');avatar.className='student-table-avatar';ident.prepend(avatar);}
        apply(avatar,row);
      });
      installStatusTabs(table,type);
    });
  }
  let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;scan()})}
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',schedule,true);window.addEventListener('lqe-news-db-ready',schedule);schedule();
})();