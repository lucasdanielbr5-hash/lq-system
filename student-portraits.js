/* Avatares por sexo, edição rápida e abas unificadas de alunos/fila de espera. */
(() => {
  const variants = [
    { id:'neutral', label:'Neutro', bg:'#e8eef7', hair:'#59463d', shirt:'#557da8', group:'all' },
    { id:'boy', label:'Menino', bg:'#e5efff', hair:'#49382f', shirt:'#3976bc', group:'male' },
    { id:'cap', label:'Menino com boné', bg:'#e3f4ed', hair:'#3c3029', shirt:'#238a78', cap:'#286b65', group:'male' },
    { id:'girl', label:'Menina', bg:'#fceaf0', hair:'#54382d', shirt:'#bd6587', group:'female' },
    { id:'bow', label:'Menina com laço', bg:'#fff0e4', hair:'#684333', shirt:'#d9788f', bow:'#e84d83', group:'female' },
    { id:'princess', label:'Princesa', bg:'#f1e9ff', hair:'#593d2e', shirt:'#9365c7', crown:true, group:'female' }
  ];
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

  function svgFor(v) {
    const longHair = ['girl','bow','princess'].includes(v.id);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 128"><rect width="96" height="128" fill="'+v.bg+'"/><circle cx="48" cy="48" r="39" fill="#fff" opacity=".26"/><path d="M7 128 Q8 98 30 94 L48 91 66 94 Q88 98 89 128Z" fill="'+v.shirt+'"/><path d="M39 78h18v19q-9 11-18 0Z" fill="#dca57f"/>'+(longHair?'<path d="M22 48Q18 15 48 13Q79 15 75 49L72 94Q64 99 60 92H36Q28 99 24 94Z" fill="'+v.hair+'"/>':'')+'<ellipse cx="48" cy="53" rx="24" ry="29" fill="#edb992"/><path d="M24 48Q19 17 48 16Q77 17 72 48Q63 34 49 32Q39 43 24 48Z" fill="'+v.hair+'"/><ellipse cx="39" cy="54" rx="2.2" ry="2.7" fill="#49352e"/><ellipse cx="57" cy="54" rx="2.2" ry="2.7" fill="#49352e"/><path d="M48 55l-2 8 4 1" fill="none" stroke="#c78d6c" stroke-width="1.3" stroke-linecap="round"/><path d="M41 70Q48 76 55 70" fill="none" stroke="#a94f52" stroke-width="2" stroke-linecap="round"/><circle cx="34" cy="64" r="3" fill="#e58d8b" opacity=".45"/><circle cx="62" cy="64" r="3" fill="#e58d8b" opacity=".45"/>'+(v.cap?'<path d="M20 39Q20 10 48 10Q73 10 76 39Z" fill="'+v.cap+'"/><path d="M43 37Q66 32 84 43Q62 46 43 40Z" fill="'+v.cap+'"/>':'')+(v.bow?'<path d="M64 22Q83 6 82 28Q68 35 64 25Q53 35 52 16Q60 11 64 22Z" fill="'+v.bow+'"/><circle cx="65" cy="24" r="4" fill="#f5a3c1"/>':'')+(v.crown?'<path d="M28 23L26 10 39 17 48 5 57 17 70 10 68 23Z" fill="#f3c95f" stroke="#c79834" stroke-width="1.5"/><circle cx="48" cy="17" r="2" fill="#ae6bcb"/>':'')+'</svg>';
  }
  variants.forEach(v => { v.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgFor(v)); });

  const db = () => window.lqeNewsDb;
  const root = () => document.getElementById('page-content');
  const activePage = name => !!document.querySelector('#sidebar .nav-item.is-active[data-page="'+name+'"]');
  const records = { students: [], waitlist: [] };
  const loading = new Set();
  const loaded = new Set();
  let picker = null;

  const css = document.createElement('style');
  css.id = 'lqe-student-compact-avatar-styles';
  css.textContent = [
    '#workspace #page-content .student-ident{display:inline-flex!important;align-items:center!important;gap:7px!important;min-width:125px!important;min-height:0!important;padding:0!important;overflow:visible!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;text-align:left!important}',
    '#workspace #page-content .student-ident>span:last-child{display:flex!important;flex-direction:column!important;gap:1px!important;min-width:0!important}',
    '#workspace #page-content .student-ident strong{display:block!important;margin:0!important;padding:0!important;max-width:none!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:#303a34!important;font-size:10px!important;font-weight:650!important;line-height:1.25!important}',
    '#workspace #page-content .student-ident small{display:block!important;margin:0!important;color:#8a918c!important;font-size:8px!important;font-weight:400!important;line-height:1.25!important}',
    '#workspace #page-content .student-table-avatar,#workspace #page-content .avatar-student,#workspace #page-content.lqe-waitlist-readable .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .avatar-student{display:inline-flex!important;position:relative!important;flex:0 0 22px!important;width:22px!important;height:22px!important;min-width:22px!important;overflow:visible!important;border:0!important;border-radius:50%!important;background:#f1f4f2!important;box-shadow:none!important;cursor:default!important}',
    '#workspace #page-content .student-table-avatar>img,#workspace #page-content .avatar-student>img,#workspace #page-content.lqe-waitlist-readable .student-table-avatar>img,#workspace #page-content.lqe-waitlist-readable .avatar-student>img{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;border-radius:50%!important}',
    '#workspace #page-content .student-avatar-edit{display:grid!important;place-items:center!important;position:absolute!important;right:-5px!important;bottom:-4px!important;z-index:2!important;width:13px!important;height:13px!important;min-width:13px!important;min-height:13px!important;padding:0!important;border:1px solid #fff!important;border-radius:50%!important;background:#e9efea!important;color:#587362!important;box-shadow:0 1px 3px #0002!important;cursor:pointer!important}',
    '#workspace #page-content .student-avatar-edit svg{width:8px!important;height:8px!important;stroke-width:2.2!important}',
    '#workspace #page-content .student-avatar-edit:hover{background:#dce9df!important}',
    '#workspace #page-content .student-table tbody td,#workspace #page-content table.data-table tbody td{height:36px!important;padding:4px 9px!important;vertical-align:middle!important}',
    '#workspace #page-content.lqe-waitlist-readable .student-table tbody td,#workspace #page-content.lqe-waitlist-readable table.data-table tbody td{height:auto!important;padding-top:16px!important;padding-bottom:16px!important;font-size:12px!important;vertical-align:middle!important}',
    '#workspace #page-content .student-table tbody td{height:auto!important;padding-top:16px!important;padding-bottom:16px!important;font-size:12px!important;vertical-align:middle!important}',
    '#workspace #page-content .student-table .student-ident{gap:11px!important;min-height:42px!important}',
    '#workspace #page-content .student-table .student-ident strong{font-size:12px!important}',
    '#workspace #page-content .student-table .student-ident small{font-size:10px!important}',
    '#workspace #page-content.lqe-waitlist-readable .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .avatar-student{width:22px!important;height:22px!important;min-width:22px!important;flex-basis:22px!important}',
    '.lqe-student-area-tabs{display:flex;align-items:center;gap:5px;margin:0 0 14px;padding:4px;border:1px solid #e9eeea;border-radius:9px;background:#fafbfa;width:max-content;max-width:100%}',
    '.lqe-student-area-tabs button{display:inline-flex;align-items:center;gap:7px;min-height:30px;padding:0 13px;border:0;border-radius:6px;background:transparent;color:#7e8981;font-family:inherit;font-size:10px;font-weight:600;cursor:pointer;white-space:nowrap}',
    '.lqe-student-area-tabs button.is-active{background:#eaf3ed;color:#35694e;box-shadow:0 1px 2px #152b1b0b}',
    '.lqe-student-area-tabs button:hover:not(.is-active){background:#f0f3f0}',
    '.lqe-avatar-picker{width:min(94vw,510px);padding:20px;border:0;border-radius:16px;background:#fff;color:#34443a;box-shadow:0 16px 55px #0003}',
    '.lqe-avatar-picker::backdrop{background:#18221b66}',
    '.lqe-avatar-picker h3{margin:0;text-align:left;font-size:15px}',
    '.lqe-avatar-picker p{margin:5px 0 14px;color:#77837a;font-size:11px}',
    '.lqe-avatar-picker-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
    '.lqe-avatar-choice{display:flex;flex-direction:column;align-items:center;gap:7px;padding:10px 5px;border:1px solid #e9eeea;border-radius:10px;background:#fff;color:#526057;font-family:inherit;font-size:10px;font-weight:500;cursor:pointer}',
    '.lqe-avatar-choice:hover{border-color:#b8cfbe;background:#f8fbf8}',
    '.lqe-avatar-choice img{width:42px;height:42px;border-radius:50%;object-fit:cover}',
    '.lqe-avatar-picker-footer{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}',
    '.lqe-avatar-picker-footer button{padding:7px 12px;border:1px solid #e2e7e3;border-radius:7px;background:#fff;color:#56645a;font-family:inherit;font-size:10px;font-weight:600;cursor:pointer}',
    '@media(max-width:760px){.lqe-student-area-tabs{width:100%}.lqe-student-area-tabs button{flex:1;justify-content:center}}'
  ].join('\n');
  document.head.appendChild(css);

  function rowName(row) {
    const strong = row.querySelector('.student-ident strong,td:first-child strong,td:first-child b');
    if (strong) return String(strong.textContent || '').trim();
    return String(row.cells?.[0]?.textContent || '').trim().replace(/\s+/g,' ').slice(0,100);
  }
  function rowId(row) {
    return row.dataset.id || row.dataset.studentId || row.dataset.waitlistId ||
      row.querySelector('[data-id]')?.dataset.id || row.querySelector('[data-student-id]')?.dataset.studentId || '';
  }
  function findRecord(type,row) {
    const name = rowName(row);
    const id = rowId(row);
    if (id) {
      const found = records[type].find(item => String(item.id) === String(id));
      if (found) return found;
    }
    const matches = records[type].filter(item => normalize(item.name) === normalize(name));
    return matches.length === 1 ? matches[0] : null;
  }
  async function loadRecords(type) {
    if (!db() || loaded.has(type) || loading.has(type)) return;
    loading.add(type);
    try {
      const fields = type === 'students' ? 'id,name,gender,avatar_key,photo_url' : 'id,name,gender,avatar_key';
      const {data,error} = await db().from(type).select(fields).limit(500);
      if (!error && Array.isArray(data)) {
        records[type] = data;
        loaded.add(type);
      } else {
        console.warn('[Legado] Não foi possível carregar os avatares da lista.',error);
      }
    } catch (error) {
      console.warn('[Legado] Falha ao carregar os avatares.',error);
    } finally {
      loading.delete(type);
    }
  }
  function avatarVariant(record) {
    const saved = variants.find(v => v.id === record?.avatar_key);
    if (record?.gender === 'masculino') {
      return saved?.group === 'male' ? saved : variants.find(v => v.id === 'boy');
    }
    if (record?.gender === 'feminino') {
      return saved?.group === 'female' ? saved : variants.find(v => v.id === 'girl');
    }
    return saved || variants[0];
  }

  function makeAvatar(row,type) {
    const cell = row.cells?.[0];
    if (!cell) return;
    let ident = cell.querySelector('.student-ident');
    if (!ident) {
      const strong = cell.querySelector('strong,b');
      if (!strong) return;
      ident = document.createElement('span');
      ident.className = 'student-ident';
      const content = document.createElement('span');
      Array.from(cell.childNodes).forEach(node => content.appendChild(node));
      ident.appendChild(content);
      cell.appendChild(ident);
    }
    let avatar = ident.querySelector('.student-table-avatar,.avatar-student');
    if (!avatar) {
      avatar = document.createElement('span');
      avatar.className = 'student-table-avatar';
      ident.prepend(avatar);
    }
    const name = rowName(row);
    const record = findRecord(type,row);
    const savedPhoto = record?.photo_url && /^https?:\/\//i.test(record.photo_url) ? record.photo_url : '';
    const variant = avatarVariant(record);
    let img = avatar.querySelector('img[data-lqe-avatar-image]');
    if (!img) {
      img = avatar.querySelector('img:not([data-lqe-avatar-image])');
      if (img) img.dataset.lqeAvatarImage = 'true';
    }
    if (!img) {
      img = document.createElement('img');
      img.dataset.lqeAvatarImage = 'true';
      img.alt = '';
      avatar.appendChild(img);
    }
    const existingSrc = img.getAttribute('src') || '';
    const nextSrc = savedPhoto || (existingSrc && !existingSrc.startsWith('data:image/svg+xml') ? existingSrc : variant.src);
    if (img.getAttribute('src') !== nextSrc) img.src = nextSrc;
    avatar.dataset.lqeAvatarKey = record?.avatar_key || variant.id;
    if (!avatar.querySelector('.student-avatar-edit')) {
      const edit = document.createElement('span');
      edit.className = 'student-avatar-edit';
      edit.setAttribute('role','button');
      edit.setAttribute('tabindex','0');
      edit.setAttribute('aria-label','Editar foto de '+name);
      edit.title = 'Editar foto';
      edit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
      const open = event => {
        event.preventDefault();
        event.stopPropagation();
        openPicker(type,row,avatar,name);
      };
      edit.addEventListener('click',open);
      edit.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){open(event);}});
      avatar.appendChild(edit);
    }
    avatar.title = 'Foto de '+name;
  }

  function openPicker(type,row,avatar,name) {
    if (picker) picker.remove();
    const record = findRecord(type,row);
    const gender = record?.gender || '';
    const available = gender === 'masculino' ? variants.filter(v => v.group === 'male') : gender === 'feminino' ? variants.filter(v => v.group === 'female') : variants;
    picker = document.createElement('dialog');
    picker.className = 'lqe-avatar-picker';
    picker.innerHTML = '<h3>Editar foto do aluno</h3><p>'+escapeHTML(name)+'</p><div class="lqe-avatar-picker-grid"></div><div class="lqe-avatar-picker-footer"><button type="button" data-close>Fechar</button></div>';
    const grid = picker.querySelector('.lqe-avatar-picker-grid');
    available.forEach(variant => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lqe-avatar-choice';
      button.innerHTML = '<img alt="" src="'+variant.src+'"><span>'+escapeHTML(variant.label)+'</span>';
      button.addEventListener('click',async () => {
        if (!record || !db()) {
          alert('Não foi possível localizar este cadastro. Atualize a lista e tente novamente.');
          return;
        }
        button.disabled = true;
        const changes = type === 'students' ? {avatar_key:variant.id,photo_url:null} : {avatar_key:variant.id};
        const {data,error} = await db().from(type).update(changes).eq('id',record.id).select('id,avatar_key');
        button.disabled = false;
        if (error || !data?.length) {
          alert('Não foi possível salvar a foto. Tente novamente.');
          return;
        }
        record.avatar_key = variant.id;
        if (type === 'students') record.photo_url = null;
        const img = avatar.querySelector('img[data-lqe-avatar-image]');
        if (img) img.src = variant.src;
        avatar.dataset.lqeAvatarKey = variant.id;
        picker.close();
      });
      grid.appendChild(button);
    });
    picker.querySelector('[data-close]').addEventListener('click',() => picker.close());
    picker.addEventListener('close',() => { picker.remove(); picker = null; });
    document.body.appendChild(picker);
    picker.showModal();
  }

  function installAreaTabs(host) {
    let nav = host.querySelector('.lqe-student-area-tabs');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'lqe-student-area-tabs';
      nav.setAttribute('aria-label','Área de alunos e prontuários');
      [
        {page:'students',label:'Alunos e prontuários'},
        {page:'waitlist',label:'Lista de espera'}
      ].forEach(tab => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.areaPage = tab.page;
        button.textContent = tab.label;
        button.addEventListener('click',() => {
          const target = document.querySelector('#sidebar .nav-item[data-page="'+tab.page+'"]');
          if (target && !activePage(tab.page)) target.click();
        });
        nav.appendChild(button);
      });
      host.insertBefore(nav,host.firstChild);
    }
    nav.querySelectorAll('button[data-area-page]').forEach(button => {
      const active = activePage(button.dataset.areaPage);
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-current',active ? 'page' : 'false');
    });
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(async () => {
      scheduled = false;
      const host = root();
      if (!host) return;
      const students = activePage('students');
      const waitlist = activePage('waitlist');
      if (!students && !waitlist) return;
      installAreaTabs(host);
      host.classList.toggle('lqe-waitlist-readable',waitlist);
      const type = waitlist ? 'waitlist' : 'students';
      await loadRecords(type);
      const selector = waitlist ? '.waitlist-table,table.data-table' : '.student-table,table.data-table';
      host.querySelectorAll(selector).forEach(table => {
        table.querySelectorAll('tbody tr').forEach(row => makeAvatar(row,type));
      });
    });
  }

  const host = root();
  if (host) new MutationObserver(schedule).observe(host,{childList:true,subtree:true});
  document.addEventListener('click',event => {
    const nav = event.target.closest('#sidebar .nav-item[data-page="students"],#sidebar .nav-item[data-page="waitlist"]');
    if (nav) window.setTimeout(schedule,140);
  });
  document.addEventListener('submit',event => {
    if (!activePage('students') && !activePage('waitlist')) return;
    loaded.delete(activePage('waitlist') ? 'waitlist' : 'students');
    window.setTimeout(schedule,500);
  },true);
  window.addEventListener('lqe-news-db-ready',schedule);
  schedule();
})();