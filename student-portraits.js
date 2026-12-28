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
    '#workspace #page-content .student-ident,#workspace #page-content.lqe-waitlist-readable .student-ident{display:inline-flex!important;align-items:center!important;gap:11px!important;min-width:125px!important;min-height:42px!important;padding:0!important;overflow:visible!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;text-align:left!important}',
    '#workspace #page-content .student-ident>span:last-child{display:flex!important;flex-direction:column!important;gap:1px!important;min-width:0!important}',
    '#workspace #page-content .student-ident strong,#workspace #page-content.lqe-waitlist-readable .student-ident strong{display:block!important;margin:0!important;padding:0!important;max-width:none!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:#303a34!important;font-size:12px!important;font-weight:650!important;line-height:1.25!important}',
    '#workspace #page-content .student-ident small,#workspace #page-content.lqe-waitlist-readable .student-ident small{display:block!important;margin:0!important;color:#8a918c!important;font-size:10px!important;font-weight:400!important;line-height:1.25!important}',
    '#workspace #page-content .student-table-avatar,#workspace #page-content .avatar-student,#workspace #page-content.lqe-waitlist-readable .student-table-avatar,#workspace #page-content.lqe-waitlist-readable .avatar-student{display:inline-flex!important;position:relative!important;flex:0 0 42px!important;width:42px!important;height:42px!important;min-width:42px!important;overflow:visible!important;border:0!important;border-radius:50%!important;background:#f1f4f2!important;box-shadow:none!important;cursor:default!important}',
    '#workspace #page-content .student-table-avatar>img,#workspace #page-content .avatar-student>img,#workspace #page-content.lqe-waitlist-readable .student-table-avatar>img,#workspace #page-content.lqe-waitlist-readable .avatar-student>img{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;border-radius:50%!important}',
    '#workspace #page-content .student-avatar-edit{display:grid!important;place-items:center!important;position:absolute!important;right:-5px!important;bottom:-4px!important;z-index:2!important;width:13px!important;height:13px!important;min-width:13px!important;min-height:13px!important;padding:0!important;border:1px solid #fff!important;border-radius:50%!important;background:#e9efea!important;color:#587362!important;box-shadow:0 1px 3px #0002!important;cursor:pointer!important}',
    '#workspace #page-content .student-avatar-edit svg{width:8px!important;height:8px!important;stroke-width:2.2!important}',
    '#workspace #page-content .student-avatar-edit:hover{background:#dce9df!important}',
    '#workspace #page-content .student-table tbody td,#workspace #page-content.lqe-waitlist-readable .waitlist-table tbody td,#workspace #page-content.lqe-waitlist-readable table.data-table tbody td{height:auto!important;min-height:0!important;padding:16px 14px!important;font-size:12px!important;vertical-align:middle!important}',
    '#workspace #page-content.lqe-waitlist-readable .student-table tbody td,#workspace #page-content.lqe-waitlist-readable table.data-table tbody td{height:auto!important;padding-top:16px!important;padding-bottom:16px!important;font-size:12px!important;vertical-align:middle!important}',
    '#workspace #page-content .student-table tbody td{height:auto!important;padding-top:16px!important;padding-bottom:16px!important;font-size:12px!important;vertical-align:middle!important}',
    '#workspace #page-content .student-table .student-ident{gap:11px!important;min-height:42px!important}',
    '#workspace #page-content .student-table .student-ident strong{font-size:12px!important}',
    '#workspace #page-content .student-table .student-ident small{font-size:10px!important}',
    '#workspace #page-content .student-table .status-badge{padding:7px 12px!important;border-radius:7px!important;font-size:10px!important;font-weight:700!important;line-height:1.35!important}',








    '#workspace #page-content .student-table tbody td:first-child{white-space:normal!important}',
    '#workspace #page-content .student-table{width:100%!important;min-width:980px!important;table-layout:fixed!important;border-collapse:separate!important;border-spacing:0!important}',
    '#workspace #page-content .student-table thead th{padding:13px 14px!important;background:#f7f9f7!important;color:#69766e!important;font-size:10px!important;font-weight:750!important;letter-spacing:.045em!important;text-transform:uppercase!important;white-space:nowrap!important;border-bottom:1px solid #e7ece8!important}',
    '#workspace #page-content .student-table thead th:nth-child(1),#workspace #page-content .student-table tbody td:nth-child(1){width:35%!important;min-width:320px!important}',
    '#workspace #page-content .student-table thead th:nth-child(2),#workspace #page-content .student-table tbody td:nth-child(2){width:14%!important;min-width:130px!important}',
    '#workspace #page-content .student-table thead th:nth-child(3),#workspace #page-content .student-table tbody td:nth-child(3){width:17%!important;min-width:145px!important}',
    '#workspace #page-content .student-table thead th:nth-child(4),#workspace #page-content .student-table tbody td:nth-child(4){width:17%!important;min-width:145px!important}',
    '#workspace #page-content .student-table thead th:nth-child(5),#workspace #page-content .student-table tbody td:nth-child(5){width:9%!important;min-width:95px!important}',
    '#workspace #page-content .student-table thead th:nth-child(6),#workspace #page-content .student-table tbody td:nth-child(6){width:135px!important;min-width:135px!important}',
    '#workspace #page-content .student-table tbody td{padding:13px 14px!important;vertical-align:middle!important;border-bottom:1px solid #edf1ed!important;background:#fff!important;line-height:1.4!important}',
    '#workspace #page-content .student-table tbody tr:hover td{background:#fbfdfb!important}',
    '#workspace #page-content .student-table .student-ident{display:flex!important;width:100%!important;max-width:100%!important;min-width:0!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;overflow:visible!important}',
    '#workspace #page-content .student-table .student-ident>span:last-child{display:flex!important;min-width:0!important;max-width:100%!important;flex:1 1 auto!important;flex-direction:column!important;align-items:flex-start!important;gap:3px!important;overflow:visible!important}',
    '#workspace #page-content .student-table .student-ident strong{max-width:100%!important;color:#26382e!important;font-size:12px!important;font-weight:700!important;line-height:1.3!important}',
    '#workspace #page-content .student-table .student-ident small{color:#758179!important;font-size:10px!important;line-height:1.25!important}',
    '#workspace #page-content .student-table .student-table-avatar{width:46px!important;height:46px!important;min-width:46px!important;flex-basis:46px!important;border-radius:12px!important}',
    '#workspace #page-content .student-table .student-indicator-list{display:flex!important;width:max-content!important;max-width:100%!important;min-width:0!important;align-items:center!important;justify-content:flex-start!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:5px!important;margin:6px 0 0!important;padding:0!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important}',
    '#workspace #page-content .student-table .student-indicator{display:inline-flex!important;width:28px!important;min-width:28px!important;max-width:28px!important;height:28px!important;min-height:28px!important;flex:0 0 28px!important;align-items:center!important;justify-content:center!important;gap:0!important;padding:5px!important;border:1px solid #e7ece8!important;border-radius:8px!important;background:#f7f9f7!important;color:#718078!important;font-size:9px!important;line-height:1!important;box-shadow:none!important;white-space:nowrap!important}',
    '#workspace #page-content .student-table .student-indicator svg{display:block!important;width:15px!important;height:15px!important;flex:0 0 15px!important;stroke-width:1.9!important}',
    '#workspace #page-content .student-table .student-indicator>span{display:none!important}',
    '#workspace #page-content .student-table .student-indicator--presence{width:auto!important;min-width:58px!important;max-width:70px!important;flex:0 0 auto!important;gap:4px!important;padding:4px 6px!important;border-color:#d5e6d9!important;background:#f0f7f1!important;color:#3d7654!important}',
    '#workspace #page-content .student-table .student-indicator--presence>span{display:inline!important;font-size:9px!important;font-weight:750!important}',
    '#workspace #page-content .student-table .student-indicator--contract{width:auto!important;min-width:65px!important;max-width:72px!important;flex:0 0 auto!important;padding:4px 6px!important;border-color:#eadfca!important;background:#fbf7ee!important;color:#92713a!important;font-size:9px!important}',
    '#workspace #page-content .student-table .student-indicator-list::-webkit-scrollbar{display:none!important}',
    '#workspace #page-content .student-table tbody td:nth-child(2),#workspace #page-content .student-table tbody td:nth-child(3),#workspace #page-content .student-table tbody td:nth-child(4){white-space:normal!important;overflow-wrap:anywhere!important;word-break:normal!important;line-height:1.4!important}',
    '#workspace #page-content .student-table tbody td:nth-child(3),#workspace #page-content .student-table tbody td:nth-child(4){color:#536158!important;font-size:11px!important}',
    '@media(max-width:760px){#workspace #page-content .student-table{min-width:920px!important}#workspace #page-content .student-table tbody td{padding:11px 10px!important}#workspace #page-content .student-table .student-ident{gap:9px!important}#workspace #page-content .student-table .student-table-avatar{width:40px!important;height:40px!important;min-width:40px!important;flex-basis:40px!important}}',















    '#workspace #page-content .student-indicator-list::-webkit-scrollbar{display:none!important}',
    '#workspace #page-content .student-indicator{position:static!important;display:inline-flex!important;width:auto!important;min-width:max-content!important;max-width:none!important;height:30px!important;min-height:30px!important;flex:0 0 auto!important;align-items:center!important;justify-content:center!important;gap:6px!important;padding:5px 9px!important;border:1px solid transparent!important;border-radius:8px!important;background:#f5f7f6;color:#637168;font-size:10px!important;font-weight:650!important;line-height:1!important;white-space:nowrap!important;box-shadow:0 1px 2px #203b2d0d}',
    '#workspace #page-content .student-indicator svg{display:block;width:16px;height:16px;flex:0 0 16px;stroke-width:1.8;filter:drop-shadow(0 1px 0 #ffffff80)}',
    '#workspace #page-content .student-indicator--presence{width:auto;min-width:48px;max-width:none;flex:0 0 auto;padding:3px 6px;gap:4px}',
    '#workspace #page-content .student-indicator--presence svg{width:14px;height:14px;flex-basis:14px}',
    '#workspace #page-content .student-indicator--presence span{font-size:9px}',
    
    
    '#workspace #page-content .student-indicator--insurance{border-color:#b9dfc5;background:linear-gradient(145deg,#effaf2,#dff2e5);color:#19834a}',
    '#workspace #page-content .student-indicator--presence{border-color:#cbded1;background:linear-gradient(145deg,#f5faf6,#e7f1e9);color:#3d7654}',
    '#workspace #page-content .student-indicator--accessibility{border-color:#c8ddeb;background:linear-gradient(145deg,#f2f8fc,#e2eff7);color:#36759a}',
    '#workspace #page-content .student-indicator--image-ok{border-color:#b9dfc5;background:linear-gradient(145deg,#effaf2,#dff2e5);color:#19834a}',
    '#workspace #page-content .student-indicator--image-no{border-color:#e5d5d2;background:linear-gradient(145deg,#fbf5f4,#f3e8e6);color:#a65e54}',
    '#workspace #page-content .student-indicator--contract{border-color:#eadbbd;background:linear-gradient(145deg,#fcf9f1,#f5eddc);color:#92713a}',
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
  ].join('\n');
  css.textContent += `
  /* Tabela em estilo planilha: linhas contínuas, colunas e rolagem horizontal. */
  #workspace #page-content .lqe-spreadsheet-scroll{width:100%!important;max-width:100%!important;min-width:0!important;overflow-x:auto!important;overflow-y:visible!important;border:1px solid #e1e8e2!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-x:contain!important}
  #workspace #page-content .lqe-spreadsheet-table{display:table!important;width:100%!important;min-width:1080px!important;table-layout:fixed!important;border-collapse:separate!important;border-spacing:0!important;background:#fff!important;margin:0!important}
  #workspace #page-content .lqe-spreadsheet-table thead th{position:sticky!important;top:0!important;z-index:3!important;padding:12px 13px!important;background:#f1f5f1!important;color:#637267!important;font-size:10px!important;font-weight:750!important;letter-spacing:.045em!important;text-transform:uppercase!important;text-align:left!important;white-space:nowrap!important;border-right:1px solid #e4ebe5!important;border-bottom:1px solid #dce5de!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:first-child{left:0!important;z-index:5!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(1),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(1){width:34%!important;min-width:350px!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(2),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(2){width:15%!important;min-width:155px!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(3),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(3){width:17%!important;min-width:170px!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(4),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(4){width:15%!important;min-width:150px!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(5),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(5){width:9%!important;min-width:105px!important}
  #workspace #page-content .lqe-spreadsheet-table thead th:nth-child(6),#workspace #page-content .lqe-spreadsheet-table tbody td:nth-child(6){width:10%!important;min-width:125px!important}
  #workspace #page-content .lqe-spreadsheet-table tbody tr{display:table-row!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
  #workspace #page-content .lqe-spreadsheet-table tbody tr:nth-child(even){background:#fafcfb!important}
  #workspace #page-content .lqe-spreadsheet-table tbody tr:hover{background:#f3f8f4!important;box-shadow:none!important}
  #workspace #page-content .lqe-spreadsheet-table tbody td{display:table-cell!important;height:auto!important;min-height:0!important;padding:13px!important;vertical-align:middle!important;background:inherit!important;color:#46564b!important;font-size:11px!important;line-height:1.4!important;white-space:normal!important;overflow-wrap:anywhere!important;border-right:1px solid #edf1ed!important;border-bottom:1px solid #e8eee9!important;border-top:0!important;border-left:0!important}
  #workspace #page-content .lqe-spreadsheet-table tbody td:first-child{position:sticky!important;left:0!important;z-index:2!important;min-width:350px!important;padding:10px 13px!important;background:#fff!important}
  #workspace #page-content .lqe-spreadsheet-table tbody tr:nth-child(even) td:first-child{background:#fafcfb!important}
  #workspace #page-content .lqe-spreadsheet-table tbody tr:hover td:first-child{background:#f3f8f4!important}
  #workspace #page-content .lqe-spreadsheet-table tbody td:last-child,#workspace #page-content .lqe-spreadsheet-table thead th:last-child{border-right:0!important}
  #workspace #page-content .lqe-spreadsheet-table .student-ident{display:flex!important;width:100%!important;max-width:100%!important;min-width:0!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;margin:0!important;padding:0!important;overflow:visible!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
  #workspace #page-content .lqe-spreadsheet-table .student-ident>span:last-child{display:flex!important;min-width:0!important;max-width:100%!important;flex:1 1 auto!important;flex-direction:column!important;align-items:flex-start!important;gap:3px!important;overflow:hidden!important}
  #workspace #page-content .lqe-spreadsheet-table .student-ident strong{max-width:100%!important;color:#26382e!important;font-size:12px!important;font-weight:700!important;line-height:1.3!important}
  #workspace #page-content .lqe-spreadsheet-table .student-ident small{color:#758179!important;font-size:10px!important;line-height:1.25!important}
  #workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:54px!important;height:54px!important;min-width:54px!important;flex:0 0 54px!important;border-radius:7px!important;background:#f0f5f1!important;box-shadow:0 0 0 1px #e4ebe5!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator-list{display:flex!important;width:max-content!important;max-width:100%!important;min-width:0!important;align-items:center!important;justify-content:flex-start!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:5px!important;margin:6px 0 0 66px!important;padding:0!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator{display:inline-flex!important;width:25px!important;min-width:25px!important;max-width:25px!important;height:25px!important;min-height:25px!important;flex:0 0 25px!important;align-items:center!important;justify-content:center!important;padding:4px!important;border:1px solid #e3eae4!important;border-radius:5px!important;background:#f6f9f6!important;color:#718078!important;font-size:9px!important;line-height:1!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator svg{width:14px!important;height:14px!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator--insurance{border-color:#b8dfc5!important;background:#edf8f0!important;color:#21834b!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator--accessibility{border-color:#c7dfed!important;background:#eff7fb!important;color:#39789b!important}
  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence{border-color:#c8dfcf!important;background:#eff7f1!important;color:#39774f!important}
  #workspace #page-content .lqe-spreadsheet-table .status-badge{display:inline-flex!important;align-items:center!important;padding:6px 9px!important;border-radius:5px!important;font-size:10px!important;font-weight:700!important;white-space:nowrap!important}
  #workspace #page-content .lqe-spreadsheet-table button{white-space:nowrap!important}
  @media(max-width:760px){
    #workspace #page-content .lqe-spreadsheet-scroll{border-radius:6px!important}
    #workspace #page-content .lqe-spreadsheet-table{min-width:1080px!important;width:1080px!important}
    #workspace #page-content .lqe-spreadsheet-table thead th{padding:10px 11px!important;font-size:9px!important}
    #workspace #page-content .lqe-spreadsheet-table tbody td{padding:10px 11px!important;font-size:10px!important}
    #workspace #page-content .lqe-spreadsheet-table tbody td:first-child{min-width:350px!important}
    #workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:48px!important;height:48px!important;min-width:48px!important;flex-basis:48px!important}
    #workspace #page-content .lqe-spreadsheet-table .student-indicator-list{margin-left:60px!important}
  }`;
  css.textContent += [
    "  /* Ajustes finos da planilha: respiro real entre as colunas e indicadores legíveis. */",
    "  #workspace #page-content .lqe-spreadsheet-scroll{overflow-x:auto!important;overflow-y:visible!important;scrollbar-width:thin!important;scrollbar-color:#b9c8bc #f1f5f2!important;border:1px solid #dfe7e0!important;border-radius:6px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table{min-width:1175px!important;width:100%!important;border-collapse:separate!important;border-spacing:0!important}",
    "  #workspace #page-content .lqe-spreadsheet-table thead th{height:42px!important;padding:11px 13px!important;background:#f2f5f2!important;color:#53665a!important;border-right:1px solid #e3eae4!important;border-bottom:1px solid #d5dfd7!important;font-size:10px!important;letter-spacing:.055em!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody tr{display:table-row!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody tr:nth-child(even){background:#f9fbf9!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody tr:hover{background:#f1f7f2!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td{display:table-cell!important;padding:12px 13px!important;vertical-align:middle!important;border-right:1px solid #edf1ed!important;border-bottom:1px solid #e5ebe6!important;background:inherit!important;color:#3e5045!important;font-size:11px!important;line-height:1.45!important;overflow-wrap:normal!important;word-break:normal!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td:first-child{position:sticky!important;left:0!important;z-index:2!important;min-width:360px!important;background:#fff!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody tr:nth-child(even) td:first-child{background:#f9fbf9!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody tr:hover td:first-child{background:#f1f7f2!important}",
    "  #workspace #page-content .lqe-spreadsheet-students{table-layout:fixed!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(1),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(1){width:31%!important;min-width:360px!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(2),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(2){width:15%!important;min-width:180px!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(3),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(3){width:18%!important;min-width:205px!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(4),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(4){width:14%!important;min-width:165px!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(5),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(5){width:9%!important;min-width:105px!important}",
    "  #workspace #page-content .lqe-spreadsheet-students thead th:nth-child(6),#workspace #page-content .lqe-spreadsheet-students tbody td:nth-child(6){width:13%!important;min-width:160px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist{table-layout:auto!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:first-child,#workspace #page-content .lqe-spreadsheet-waitlist tbody td:first-child{width:360px!important;min-width:360px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:not(:first-child),#workspace #page-content .lqe-spreadsheet-waitlist tbody td:not(:first-child){min-width:145px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:last-child,#workspace #page-content .lqe-spreadsheet-waitlist tbody td:last-child{min-width:160px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:50px!important;height:50px!important;min-width:50px!important;flex-basis:50px!important;border-radius:6px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-table-avatar>img{border-radius:6px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator-list{margin:6px 0 0!important;gap:5px!important;overflow-x:visible!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator{width:26px!important;min-width:26px!important;max-width:26px!important;height:26px!important;min-height:26px!important;flex:0 0 26px!important;border-radius:6px!important;padding:4px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence{width:auto!important;min-width:0!important;max-width:none!important;flex:0 0 auto!important;padding:4px 7px!important;gap:5px!important;height:26px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence>span{display:inline!important;font-size:9px!important;font-weight:750!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--contract{width:auto!important;min-width:0!important;max-width:130px!important;flex:0 0 auto!important;padding:4px 7px!important}",
    "  @media(max-width:760px){#workspace #page-content .lqe-spreadsheet-table{min-width:1175px!important}#workspace #page-content .lqe-spreadsheet-table thead th{padding:10px 11px!important;font-size:9px!important}#workspace #page-content .lqe-spreadsheet-table tbody td{padding:10px 11px!important;font-size:10px!important}}"
  ].join('');
  css.textContent += [
    "  /* Reduz a altura de cada linha/aluno sem transformar a tabela em cartões. */",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td{padding-top:7px!important;padding-bottom:7px!important;line-height:1.3!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td:first-child{padding-top:6px!important;padding-bottom:6px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-ident{gap:9px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:42px!important;height:42px!important;min-width:42px!important;flex-basis:42px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator-list{margin-top:3px!important;gap:4px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator{height:22px!important;min-height:22px!important;width:22px!important;min-width:22px!important;max-width:22px!important;flex-basis:22px!important;padding:3px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator svg{width:13px!important;height:13px!important;flex-basis:13px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence{height:22px!important;min-height:22px!important;width:auto!important;min-width:0!important;max-width:none!important;flex:0 0 auto!important;padding:3px 6px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--contract{height:22px!important;min-height:22px!important;width:auto!important;min-width:0!important;max-width:130px!important;flex:0 0 auto!important;padding:3px 6px!important}",
    "  @media(max-width:760px){#workspace #page-content .lqe-spreadsheet-table tbody td{padding-top:6px!important;padding-bottom:6px!important}#workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:40px!important;height:40px!important;min-width:40px!important;flex-basis:40px!important}}"
  ].join('');
  css.textContent += [
    "  /* Fila de espera: mesma linguagem de planilha, com linhas compactas e colunas equilibradas. */",
    "  #workspace #page-content .lqe-spreadsheet-waitlist{display:table!important;width:100%!important;min-width:1040px!important;table-layout:auto!important;border-collapse:separate!important;border-spacing:0!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th{height:38px!important;padding:8px 11px!important;white-space:nowrap!important;background:#f0f4f0!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist tbody tr{height:1px!important;min-height:0!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist tbody td{height:auto!important;min-height:0!important;padding:5px 10px!important;vertical-align:middle!important;font-size:10px!important;line-height:1.25!important;white-space:normal!important;overflow-wrap:normal!important;word-break:normal!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:first-child,#workspace #page-content .lqe-spreadsheet-waitlist tbody td:first-child{position:sticky!important;left:0!important;z-index:2!important;width:290px!important;min-width:290px!important;background:#fff!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:first-child{z-index:5!important;background:#f0f4f0!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist tbody tr:nth-child(even) td:first-child{background:#f9fbf9!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist tbody tr:hover td:first-child{background:#f1f7f2!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:not(:first-child),#workspace #page-content .lqe-spreadsheet-waitlist tbody td:not(:first-child){min-width:125px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist thead th:last-child,#workspace #page-content .lqe-spreadsheet-waitlist tbody td:last-child{min-width:145px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-ident{display:flex!important;align-items:center!important;gap:8px!important;min-height:0!important;min-width:0!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-ident>span:last-child{min-width:0!important;gap:1px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-ident strong{font-size:11px!important;line-height:1.15!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-ident small{font-size:9px!important;line-height:1.1!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-table-avatar{width:34px!important;height:34px!important;min-width:34px!important;flex:0 0 34px!important;border-radius:5px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .student-table-avatar>img{border-radius:5px!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist .status-badge{padding:3px 6px!important;font-size:9px!important;line-height:1.1!important}",
    "  #workspace #page-content .lqe-spreadsheet-waitlist button{min-height:26px!important;padding:4px 7px!important;font-size:9px!important;line-height:1.1!important}",
    "  @media(max-width:760px){#workspace #page-content .lqe-spreadsheet-waitlist{min-width:1040px!important;width:1040px!important}#workspace #page-content .lqe-spreadsheet-waitlist tbody td{padding:4px 8px!important}#workspace #page-content .lqe-spreadsheet-waitlist thead th{padding:8px!important}}"
  ].join('');
  css.textContent += [
    "  /* Compactação extra das linhas da planilha. */",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td{padding-top:4px!important;padding-bottom:4px!important;line-height:1.2!important}",
    "  #workspace #page-content .lqe-spreadsheet-table tbody td:first-child{padding-top:3px!important;padding-bottom:3px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-ident{gap:8px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:34px!important;height:34px!important;min-width:34px!important;flex-basis:34px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-ident strong{font-size:11px!important;line-height:1.15!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-ident small{font-size:9px!important;line-height:1.1!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator-list{margin-top:2px!important;gap:3px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator{height:18px!important;min-height:18px!important;width:18px!important;min-width:18px!important;max-width:18px!important;flex-basis:18px!important;padding:2px!important;border-radius:4px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator svg{width:11px!important;height:11px!important;flex-basis:11px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence{height:18px!important;min-height:18px!important;width:auto!important;min-width:0!important;max-width:none!important;flex:0 0 auto!important;padding:2px 5px!important;gap:3px!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--presence>span{font-size:8px!important;line-height:1!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .student-indicator--contract{height:18px!important;min-height:18px!important;width:auto!important;min-width:0!important;max-width:115px!important;flex:0 0 auto!important;padding:2px 5px!important;font-size:8px!important;line-height:1!important}",
    "  #workspace #page-content .lqe-spreadsheet-table .status-badge{padding:4px 7px!important;font-size:9px!important}",
    "  @media(max-width:760px){#workspace #page-content .lqe-spreadsheet-table tbody td{padding-top:3px!important;padding-bottom:3px!important}#workspace #page-content .lqe-spreadsheet-table .student-table-avatar{width:32px!important;height:32px!important;min-width:32px!important;flex-basis:32px!important}}"
  ].join('');
  document.head.appendChild(css);
  const listAvatarCss = document.createElement('style');
  listAvatarCss.id = 'lqe-readonly-list-avatar-layout';
  listAvatarCss.textContent = `
    #workspace #page-content .lqe-readonly-student-ident{
      display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;
      gap:8px!important;min-width:0!important;max-width:100%!important;min-height:34px!important;
      padding:0!important;margin:0!important;vertical-align:middle!important;overflow:visible!important;
      border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;
      text-align:left!important;white-space:normal!important
    }
    #workspace #page-content .lqe-readonly-student-ident .student-table-avatar,
    #workspace #page-content .lqe-readonly-student-ident .avatar-student{
      display:inline-flex!important;position:relative!important;flex:0 0 34px!important;
      width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;
      overflow:hidden!important;border:0!important;border-radius:50%!important;background:#f1f4f2!important;
      box-shadow:0 0 0 1px #e5ebe6!important;cursor:default!important
    }
    #workspace #page-content .lqe-readonly-student-ident .student-table-avatar>img,
    #workspace #page-content .lqe-readonly-student-ident .avatar-student>img{
      display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
      object-fit:cover!important;object-position:center!important;border-radius:50%!important
    }
    #workspace #page-content .lqe-readonly-student-ident .student-avatar-edit{display:none!important}
    #workspace #page-content .lqe-list-student-name{display:inline-flex!important;align-items:center!important;min-width:0!important;max-width:100%!important}
    #workspace #page-content .lqe-agenda-view-right{display:flex!important;align-items:center!important;justify-content:center!important;margin-left:auto!important;margin-right:0!important;text-align:center!important;width:max-content!important;max-width:100%!important;gap:0!important;align-self:flex-end!important;justify-self:end!important;float:right!important}
    #workspace #page-content .lqe-agenda-view-right::before,
    #workspace #page-content .lqe-agenda-view-right::after{content:none!important;display:none!important}
    #workspace #page-content .lqe-agenda-view-right>*{text-align:center!important}
    #workspace #page-content .lqe-agenda-view-right{margin-left:auto!important;margin-right:0!important}
    @media(max-width:650px){
      #workspace #page-content .lqe-readonly-student-ident{gap:7px!important;min-height:30px!important}
      #workspace #page-content .lqe-readonly-student-ident .student-table-avatar,
      #workspace #page-content .lqe-readonly-student-ident .avatar-student{
        flex-basis:30px!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important
      }
    }`;
  document.head.appendChild(listAvatarCss);
  const avatarFallbackCss = document.createElement('style');
  avatarFallbackCss.id = 'lqe-avatar-photo-or-illustration';
  avatarFallbackCss.textContent = `
    #workspace #page-content .student-table-avatar.lqe-avatar-has-photo,
    #workspace #page-content .avatar-student.lqe-avatar-has-photo,
    #workspace #page-content .finance-session-avatar.lqe-avatar-has-photo,
    #workspace #page-content .student-table-avatar.lqe-avatar-has-illustration,
    #workspace #page-content .avatar-student.lqe-avatar-has-illustration,
    #workspace #page-content .finance-session-avatar.lqe-avatar-has-illustration{
      display:inline-flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important
    }
    #workspace #page-content .lqe-avatar-inline-art,
    #sidebar-avatar>.lqe-avatar-inline-art,
    .profile-photo-placeholder>.lqe-avatar-inline-art,
    .lqe-birthday-student>.lqe-avatar-inline-art{
      display:block!important;width:100%!important;height:100%!important;max-width:100%!important;
      object-fit:cover!important;border-radius:inherit!important;overflow:hidden!important
    }
    #workspace #page-content .student-table-avatar>img,
    #workspace #page-content .avatar-student>img,
    #workspace #page-content .finance-session-avatar>img{
      display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
      object-fit:cover!important;object-position:center!important;border-radius:inherit!important
    }
    #workspace #page-content .student-table-avatar.lqe-avatar-has-photo,
    #workspace #page-content .avatar-student.lqe-avatar-has-photo,
    #workspace #page-content .finance-session-avatar.lqe-avatar-has-photo{overflow:hidden!important}
    #workspace #page-content .student-table-avatar.lqe-avatar-has-illustration>svg,
    #workspace #page-content .avatar-student.lqe-avatar-has-illustration>svg,
    #workspace #page-content .finance-session-avatar.lqe-avatar-has-illustration>svg{flex:0 0 100%!important}
    #workspace #page-content .student-avatar-edit{z-index:3!important}
    #sidebar-avatar{overflow:hidden!important;padding:0!important}
    #sidebar-avatar>.lqe-avatar-inline-art{border-radius:inherit!important}
    .profile-photo-placeholder{overflow:hidden}
    .profile-photo-placeholder>.lqe-avatar-inline-art{width:100%;height:100%;border-radius:inherit}
    .lqe-birthday-student>.lqe-avatar-inline-art{width:52px;height:52px;min-width:52px;flex:0 0 52px;border-radius:50%}
    .profile-photo.lqe-avatar-inline-art,.student-profile-photo.lqe-avatar-inline-art{
      display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit
    }`;
  document.head.appendChild(avatarFallbackCss);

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
      const fields = type === 'students' ? 'id,name,gender,avatar_key,photo_url,insurance_enabled,insurance_name,accessibility_needs,image_authorization,contract_expires_at' : 'id,name,gender,avatar_key';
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

  let attendanceRows = [];
  async function loadAttendance() {
    if (!db() || attendanceRows.length) return;
    try {
      const result = await db().from('appointments').select('student_id,student_name,status,attendance_status').limit(5000);
      if (!result.error && Array.isArray(result.data)) attendanceRows = result.data;
    } catch (error) { console.warn('[Legado] Presença indisponível.', error); }
  }
  const indicatorPaths = {
    insurance: '<path d="M12 3.5v14"/><path d="m6.5 12 5.5 5.5 5.5-5.5"/><path d="M5 20.5h14"/>',
    presence: '<path d="M4 19.5h16"/><path d="M6.5 16V11m5 5V6m5 10v-3"/><path d="m5 8 5-4 4 3 5-5"/>',
    accessibility: '<circle cx="12" cy="4.2" r="2.1"/><path d="M4.5 9.2h15M12 7v13.5m0-7.2-4.8 6.2M12 13.3l4.8 6.2"/>',
    'image-ok': '<rect x="2.8" y="4.2" width="18.4" height="15.6" rx="3"/><circle cx="8.4" cy="9.2" r="1.8"/><path d="m4.5 17 4.2-4 3.1 2.7 2.2-2 3.5 3.3"/><path d="m15.8 7.3 1.6 1.6 3-3.2"/>',
    'image-no': '<rect x="2.8" y="4.2" width="18.4" height="15.6" rx="3"/><circle cx="8.4" cy="9.2" r="1.8"/><path d="m4.5 17 4.2-4 3.1 2.7 2.2-2 3.5 3.3"/><path d="m16 7 4 4m0-4-4 4"/>',
    contract: '<rect x="4" y="3.5" width="16" height="18" rx="2.5"/><path d="M8 2v4m8-4v4M4 8.5h16"/><path d="m8 13 2 2 4-4m-6 7h8"/>'
  };
  function indicator(kind, title, textValue) {
    const el = document.createElement('span');
    el.className = 'student-indicator student-indicator--' + kind;
    el.title = title;
    el.setAttribute('aria-label', title);
    el.setAttribute('role', 'img');
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + indicatorPaths[kind] + '</svg>' + (textValue ? '<span>' + escapeHTML(textValue) + '</span>' : '');
    return el;
  }
  function renderStudentIndicators(row, record) {
    if (!record || row.dataset.lqeIndicatorsRendered === String(record.id)) return;
    const cell = row.cells && row.cells[0];
    if (!cell) return;
    let list = cell.querySelector('.student-indicator-list');
    if (!list) { list = document.createElement('span'); list.className = 'student-indicator-list'; cell.appendChild(list); }
    list.replaceChildren();
    if (record.insurance_enabled) list.appendChild(indicator('insurance', 'Convênio habilitado' + (record.insurance_name ? ': ' + record.insurance_name : '')));
    if (record.accessibility_needs && String(record.accessibility_needs).trim()) list.appendChild(indicator('accessibility', 'Necessidades de acessibilidade: ' + record.accessibility_needs));
    if (record.image_authorization === true) list.appendChild(indicator('image-ok', 'Autorização de uso de imagem concedida'));
    if (record.image_authorization === false) list.appendChild(indicator('image-no', 'Autorização de uso de imagem não concedida'));
    if (record.contract_expires_at) {
      const date = new Date(record.contract_expires_at + 'T00:00:00');
      const label = Number.isNaN(date.getTime()) ? record.contract_expires_at : date.toLocaleDateString('pt-BR');
      list.appendChild(indicator('contract', 'Vigência do contrato até ' + label));
    }
    const id = String(record.id);
    const name = normalize(record.name);
    const related = attendanceRows.filter(item => String(item.student_id || '') === id || (!item.student_id && normalize(item.student_name) === name));
    const attended = related.filter(item => /presen|realiz|conclu|attended/i.test(String(item.attendance_status || item.status || ''))).length;
    const absent = related.filter(item => /falta|ausen|no.?show|absent/i.test(String(item.attendance_status || item.status || ''))).length;
    if (attended + absent) {
      const rate = Math.round(attended / (attended + absent) * 100);
      list.appendChild(indicator('presence', 'Presença: ' + rate + '% · Faltas: ' + absent, rate + '% · ' + absent + 'F'));
    }
    row.dataset.lqeIndicatorsRendered = String(record.id);
  }

  function avatarVariant(record) {
    const saved = variants.find(v => v.id === record?.avatar_key);
    const gender = normalize(record?.gender || record?.sex || record?.gender_identity || '');
    const male = ['masculino','masculina','m','male','boy','menino'].includes(gender);
    const female = ['feminino','feminina','f','female','girl','menina'].includes(gender);
    if (male) return saved?.group === 'male' ? saved : variants.find(v => v.id === 'boy');
    if (female) return saved?.group === 'female' ? saved : variants.find(v => v.id === 'girl');
    return saved || variants[0];
  }

  function illustrationElement(record,options = {}) {
    const name = String(record?.name || options.name || 'Usuário').trim();
    const variant = avatarVariant(record || {});
    const holder = document.createElement('span');
    holder.innerHTML = svgFor(variant);
    const svg = holder.querySelector('svg');
    if (!svg) return null;
    svg.classList.add('lqe-avatar-inline-art');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Avatar ilustrado de ' + name);
    svg.setAttribute('focusable','false');
    svg.dataset.avatarVariant = variant.id;
    return svg;
  }

  function mountInlineIllustration(avatar,record,options = {}) {
    if (!avatar) return;
    const name = String(record?.name || options.name || 'Usuário').trim();
    const variant = avatarVariant(record || {});
    const avatarKey = String(record?.avatar_key || variant.id);
    const gender = String(record?.gender || record?.sex || '');
    const title = 'Avatar ilustrado de ' + name;
    const existing = avatar.querySelector('svg.lqe-avatar-inline-art');

    // Evita substituir o SVG idêntico: o MutationObserver da página observa
    // childList e uma troca desnecessária reiniciava o próprio observador sem parar.
    if (
      existing &&
      existing.dataset.avatarVariant === variant.id &&
      avatar.dataset.lqeAvatarKey === avatarKey &&
      avatar.dataset.lqeAvatarGender === gender
    ) {
      existing.setAttribute('aria-label','Avatar ilustrado de ' + name);
      if (options.editButton && !avatar.contains(options.editButton)) {
        avatar.appendChild(options.editButton);
      }
      avatar.title = title;
      avatar.setAttribute('role','img');
      avatar.setAttribute('aria-label',title);
      return existing;
    }

    const svg = illustrationElement(record,options);
    if (!svg) return;
    avatar.replaceChildren(svg);
    if (options.editButton) avatar.appendChild(options.editButton);
    avatar.classList.remove('lqe-avatar-has-photo','lqe-avatar-has-initial');
    avatar.classList.add('lqe-avatar-has-illustration');
    avatar.dataset.lqeAvatarKey = avatarKey;
    avatar.dataset.lqeAvatarGender = gender;
    avatar.title = title;
    avatar.setAttribute('role','img');
    avatar.setAttribute('aria-label',title);
    return svg;
  }

  function renderAvatarContent(avatar,record,options = {}) {
    if (!avatar) return;
    const name = String(record?.name || options.name || '?').trim();
    const photoUrl = String(options.photoUrl ?? record?.photo_url ?? '').trim();
    const editButton = options.editButton || null;
    if (!/^https?:\/\//i.test(photoUrl)) {
      mountInlineIllustration(avatar,record,{name,editButton});
      return;
    }

    const avatarKey = String(record?.avatar_key || avatarVariant(record || {}).id);
    const gender = String(record?.gender || record?.sex || '');
    const photoTitle = 'Foto de ' + name;
    const existingImage = avatar.querySelector('img[data-lqe-avatar-image="true"]');
    if (
      existingImage &&
      existingImage.getAttribute('src') === photoUrl &&
      avatar.dataset.lqeAvatarKey === avatarKey &&
      avatar.dataset.lqeAvatarGender === gender
    ) {
      if (editButton && !avatar.contains(editButton)) avatar.appendChild(editButton);
      avatar.title = photoTitle;
      avatar.setAttribute('role','img');
      avatar.setAttribute('aria-label',photoTitle);
      return;
    }

    avatar.replaceChildren();
    const img = document.createElement('img');
    img.dataset.lqeAvatarImage = 'true';
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = photoUrl;
    img.addEventListener('error',() => {
      mountInlineIllustration(avatar,record,{name,editButton});
    },{once:true});
    avatar.appendChild(img);
    if (editButton) avatar.appendChild(editButton);
    avatar.classList.add('lqe-avatar-has-photo');
    avatar.classList.remove('lqe-avatar-has-illustration','lqe-avatar-has-initial');
    avatar.dataset.lqeAvatarKey = avatarKey;
    avatar.dataset.lqeAvatarGender = gender;
    avatar.title = photoTitle;
    avatar.setAttribute('role','img');
    avatar.setAttribute('aria-label',photoTitle);
  }

  window.lqeStudentAvatarSource = record => {
    const savedPhoto = String(record?.photo_url || '').trim();
    if (/^https?:\/\//i.test(savedPhoto)) return savedPhoto;
    return avatarVariant(record || {}).src;
  };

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
    const record = type === 'waitlist'
      ? (findStudentRecordByLabel(name) || findRecord(type,row))
      : findRecord(type,row);
    const savedPhoto = record?.photo_url && /^https?:/i.test(record.photo_url) ? record.photo_url : '';
    let edit = avatar.querySelector('.student-avatar-edit');
    if (!edit) {
      edit = document.createElement('span');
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
    }
    renderAvatarContent(avatar,record,{photoUrl:savedPhoto,name,editButton:edit});
  }


  function photoAvatarInitials(record) {
    const words = String(record?.name || '').trim().split(/\s+/).filter(Boolean);
    return words.slice(0,2).map(word => word[0] || '').join('').toLocaleUpperCase('pt-BR');
  }

  function removeLegacyInitialAvatar(scope,record,canonicalAvatar) {
    if (!scope || !record) return;
    const selectors = [
      '.student-photo-initials','.avatar','.student-avatar','.avatar-student',
      '.student-table-avatar','.appointment-avatar','.student-initials',
      '.student-initial','.avatar-initial','.avatar-initials',
      '.student-monogram','.initial-avatar','[data-avatar-initial]'
    ].join(',');
    const initials = photoAvatarInitials(record);
    const first = initials.slice(0,1);
    scope.querySelectorAll(selectors).forEach(candidate => {
      if (candidate === canonicalAvatar || canonicalAvatar?.contains(candidate)) return;
      if (candidate.contains(canonicalAvatar)) return;
      if (candidate.matches('button,[role="button"]') || candidate.querySelector('img,svg,video,canvas')) return;
      const label = String(candidate.textContent || '').trim().toLocaleUpperCase('pt-BR').replace(/[^A-Z]/g,'');
      if (!label || label.length > 2) return;
      if (label === first || label === initials || /^[A-Z]{1,2}$/.test(label)) candidate.remove();
    });
  }

  function mountPhotoAvatarInSlot(slot,record,sizeClass,anchorSelector) {
    if (!slot || !record) return null;
    let avatar = slot.querySelector('.student-photo-avatar');
    if (!avatar) {
      avatar = document.createElement('span');
      avatar.className = 'student-photo-avatar ' + sizeClass;
      const anchor = anchorSelector ? slot.querySelector(anchorSelector) : null;
      if (anchor && anchor.parentElement === slot) slot.insertBefore(avatar,anchor);
      else slot.insertBefore(avatar,slot.firstChild);
    }
    renderAvatarContent(avatar,record,{name:record.name});
    avatar.classList.add('lqe-photo-avatar-ready');
    removeLegacyInitialAvatar(slot,record,avatar);
    return avatar;
  }

  function decorateDashboardAndAgendaPhotoAvatars(host) {
    if (!host) return;
    const slots = [
      {
        selector:'.dashboard-appointment-item .appointment-student-row',
        name:'.appointment-student-row > strong,.appointment-student-row [data-student-name],strong',
        size:'student-photo-avatar--small',
        anchor:'.appointment-student-row > strong'
      },
      {
        selector:'.agenda-appointment-card .agenda-student-heading',
        name:'.agenda-student-name > strong,.agenda-student-name [data-student-name],strong',
        size:'student-photo-avatar--small',
        anchor:'.agenda-student-name'
      },
      {
        selector:'.agenda-slot-student',
        name:'> strong,strong,[data-student-name]',
        size:'student-photo-avatar--small',
        anchor:'> strong'
      },
      {
        selector:'.agenda-upcoming-student',
        name:'.agenda-upcoming-identity > strong,strong,[data-student-name]',
        size:'student-photo-avatar--small',
        anchor:'.agenda-upcoming-identity'
      },
      {
        selector:'.agenda-upcoming-card .compact-student-block',
        name:'strong,[data-student-name]',
        size:'student-photo-avatar--small',
        anchor:':scope > span:last-child'
      },
      {
        selector:'.attendance-student-banner',
        name:'strong,[data-student-name]',
        size:'student-photo-avatar--small',
        anchor:'strong'
      }
    ];

    slots.forEach(spec => {
      host.querySelectorAll(spec.selector).forEach(slot => {
        let nameNode = null;
        try { nameNode = slot.querySelector(spec.name); } catch (_) {}
        const name = String(nameNode?.dataset?.studentName || nameNode?.textContent || '').trim();
        const record = findStudentRecordByLabel(name);
        if (!record) return;
        mountPhotoAvatarInSlot(slot,record,spec.size,spec.anchor);
      });
    });
  }

  function findStudentRecordByLabel(value) {
    const key = normalize(value);
    if (!key) return null;
    const matches = records.students.filter(item => normalize(item.name) === key);
    return matches.length === 1 ? matches[0] : null;
  }

  function readOnlyAvatar(ident,record) {
    if (!ident || !record) return;
    const card = ident.closest('.appointment-item,.agenda-appointment-card,.agenda-upcoming-card,.agenda-upcoming-item,.attendance-student-banner,.appointment-card,.attendance-item,.schedule-item');
    const nativeAvatar = card?.querySelector('.student-photo-avatar');
    if (nativeAvatar && !ident.contains(nativeAvatar)) {
      renderAvatarContent(nativeAvatar,record,{name:record.name});
      removeLegacyInitialAvatar(card,record,nativeAvatar);
      return;
    }
    let avatar = ident.querySelector('.student-table-avatar,.avatar-student');
    if (!avatar) {
      avatar = document.createElement('span');
      avatar.className = 'student-table-avatar';
      ident.insertBefore(avatar,ident.firstChild);
    }
    renderAvatarContent(avatar,record);
    ident.classList.add('lqe-readonly-student-ident');
  }

  function wrapReadOnlyStudentName(container,nameNode,record) {
    if (!container || !nameNode || !record) return;
    const card = container.closest('.appointment-item,.agenda-appointment-card,.agenda-upcoming-card,.agenda-upcoming-item,.attendance-student-banner,.appointment-card,.attendance-item,.schedule-item');
    const nativeAvatar = card?.querySelector('.student-photo-avatar');
    if (nativeAvatar) {
      renderAvatarContent(nativeAvatar,record,{name:record.name});
      removeLegacyInitialAvatar(card,record,nativeAvatar);
      return;
    }
    const existing = nameNode.closest('.student-ident');
    if (existing) {
      readOnlyAvatar(existing,record);
      return;
    }
    const ident = document.createElement('span');
    ident.className = 'student-ident lqe-readonly-student-ident';
    const nameWrap = document.createElement('span');
    nameWrap.className = 'lqe-list-student-name';
    nameNode.parentNode.insertBefore(ident,nameNode);
    ident.appendChild(nameWrap);
    nameWrap.appendChild(nameNode);
    readOnlyAvatar(ident,record);
  }

  function decorateStudentRow(row) {
    const cells = Array.from(row.cells || []);
    if (!cells.length) return;
    for (const record of records.students) {
      const key = normalize(record.name);
      if (!key) continue;
      const cell = cells.find(candidate => {
        const exactElements = Array.from(candidate.querySelectorAll('.student-ident strong,strong,b,a,[data-student-name]'));
        return exactElements.some(el => normalize(el.textContent) === key) || normalize(candidate.textContent) === key;
      });
      if (!cell) continue;
      const existing = cell.querySelector('.student-ident');
      if (existing) {
        readOnlyAvatar(existing,record);
        return;
      }
      let nameNode = Array.from(cell.querySelectorAll('strong,b,a,[data-student-name]')).find(el => normalize(el.textContent) === key);
      if (nameNode?.tagName !== 'A') {
        const link = nameNode?.closest('a');
        if (link && normalize(link.textContent) === key) nameNode = link;
      }
      if (!nameNode && normalize(cell.textContent) === key) {
        const ident = document.createElement('span');
        ident.className = 'student-ident lqe-readonly-student-ident';
        const nameWrap = document.createElement('span');
        nameWrap.className = 'lqe-list-student-name';
        Array.from(cell.childNodes).forEach(node => nameWrap.appendChild(node));
        ident.appendChild(nameWrap);
        cell.appendChild(ident);
        readOnlyAvatar(ident,record);
        return;
      }
      if (nameNode) wrapReadOnlyStudentName(cell,nameNode,record);
      return;
    }
  }

  function decorateExistingStudentNames(host) {
    host.querySelectorAll('.student-ident').forEach(ident => {
      if (ident.closest('.student-table,.waitlist-table,.lqe-spreadsheet-table')) return;
      const label = ident.querySelector('strong,b')?.textContent || '';
      const record = findStudentRecordByLabel(label);
      if (record) readOnlyAvatar(ident,record);
    });
    host.querySelectorAll('.student-name,.appointment-student,[data-student-name]').forEach(node => {
      const record = findStudentRecordByLabel(node.dataset.studentName || node.textContent);
      if (!record || node.closest('.student-table,.waitlist-table,.lqe-spreadsheet-table')) return;
      wrapReadOnlyStudentName(node.parentElement,node,record);
    });
    host.querySelectorAll('.finance-session-identity,.appointment-card,.appointment-item,.attendance-item,.schedule-item,.agenda-slot.agenda-appointment-card,.agenda-upcoming-card,.agenda-upcoming-item,[role="listitem"]').forEach(item => {
      if (item.querySelector('.student-photo-avatar')) return;
      if (item.querySelector('.student-ident,.student-table-avatar')) return;
      const nameNode = Array.from(item.querySelectorAll('strong,b,a,span,p,[data-student-name]')).find(el => {
        return el.children.length === 0 && !!findStudentRecordByLabel(el.dataset.studentName || el.textContent);
      });
      if (!nameNode) return;
      const record = findStudentRecordByLabel(nameNode.dataset.studentName || nameNode.textContent);
      let target = nameNode;
      const link = nameNode.closest('a');
      if (link && normalize(link.textContent) === normalize(record.name)) target = link;
      wrapReadOnlyStudentName(item,target,record);
    });
    host.querySelectorAll('li').forEach(item => {
      if (item.querySelector('.student-ident,.student-table-avatar')) return;
      const nameNode = Array.from(item.querySelectorAll('strong,b,a,[data-student-name]')).find(el => {
        return !!findStudentRecordByLabel(el.textContent);
      });
      if (!nameNode) return;
      const record = findStudentRecordByLabel(nameNode.textContent);
      let target = nameNode;
      const link = nameNode.closest('a');
      if (link && normalize(link.textContent) === normalize(record.name)) target = link;
      wrapReadOnlyStudentName(item,target,record);
    });
  }

  function centerAgendaButtons(host) {
    host.querySelectorAll('button,a,[role="button"]').forEach(button => {
      const raw = normalize(button.textContent).replace(/[←→➜➝›»]/g,' ');
      const label = raw.trim().split(/\s+/).filter(Boolean).join(' ');
      if (!label.includes('ver agenda')) return;
      button.classList.add('lqe-agenda-view-right');
      const walker = document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach(node => { node.textContent = node.textContent.replace(/[←→➜➝›»]/g,' '); });
      button.querySelectorAll('[class*="arrow"],[class*="chevron"],[data-lucide*="arrow"],[data-lucide*="chevron"]').forEach(icon => icon.remove());
      button.style.setProperty('display','flex','important');
      button.style.setProperty('align-items','center','important');
      button.style.setProperty('justify-content','center','important');
      button.style.setProperty('text-align','center','important');
      button.style.setProperty('margin-left','auto','important');
      button.style.setProperty('margin-right','0','important');
      button.style.setProperty('align-self','flex-end','important');
      button.style.setProperty('justify-self','end','important');
      button.style.setProperty('float','right','important');
      button.style.setProperty('width','max-content','important');
      button.style.setProperty('max-width','100%','important');
    });
  }

  function decorateFinanceStudentAvatars(host) {
    host.querySelectorAll('.finance-session-card').forEach(card => {
      const name = card.querySelector('.finance-session-name-row>strong,.finance-session-main>strong')?.textContent || '';
      const record = findStudentRecordByLabel(name);
      const avatar = card.querySelector('.finance-session-avatar');
      if (!record || !avatar) return;
      renderAvatarContent(avatar,record);
    });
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
        const editButton = avatar.querySelector('.student-avatar-edit');
        renderAvatarContent(avatar,record,{photoUrl:'',name,editButton});
        picker.close();
      });
      grid.appendChild(button);
    });
    picker.querySelector('[data-close]').addEventListener('click',() => picker.close());
    picker.addEventListener('close',() => { picker.remove(); picker = null; });
    document.body.appendChild(picker);
    picker.showModal();
  }


  function decorateProfileAvatarFallbacks() {
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    if (sidebarAvatar && !sidebarAvatar.querySelector('img,svg')) {
      const displayName = document.getElementById('sidebar-name')?.textContent?.trim() || 'Profissional';
      mountInlineIllustration(sidebarAvatar,{name:displayName,gender:''});
    }

    document.querySelectorAll('.profile-photo-placeholder').forEach(placeholder => {
      if (placeholder.querySelector('img,svg')) return;
      const svg = illustrationElement({name:'Perfil profissional',gender:''});
      if (svg) placeholder.replaceChildren(svg);
      placeholder.classList.add('lqe-profile-avatar-fallback');
    });
  }

  function handleExternalAvatarImageError(event) {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.lqeFallbackApplied === 'true') return;
    if (!img.matches('.lqe-birthday-student img,.profile-photo-wrap img,.profile-photo-placeholder img,.profile-photo,.user-avatar-image,.topbar-profile-photo,.student-profile-photo,#sidebar-avatar img')) return;
    img.dataset.lqeFallbackApplied = 'true';
    const birthdayCard = img.closest('.lqe-birthday-student');
    const name = birthdayCard?.querySelector('strong')?.textContent?.trim() || birthdayCard?.dataset?.studentName || img.alt || 'Usuário';
    const record = birthdayCard ? findStudentRecordByLabel(name) : null;
    const svg = illustrationElement(record || {name,gender:''},{name});
    if (!svg) return;
    for (const className of img.classList) svg.classList.add(className);
    img.replaceWith(svg);
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(async () => {
      scheduled = false;
      const host = root();
      if (!host) return;
      centerAgendaButtons(host);
      const students = activePage('students');
      const waitlist = activePage('waitlist');
      if (!students && !waitlist) {
        // Nas demais telas, acrescenta somente avatares de leitura nas listas
        // em que o nome corresponde exatamente a um cadastro de aluno.
        await loadRecords('students');
        decorateDashboardAndAgendaPhotoAvatars(host);
        decorateExistingStudentNames(host);
        host.querySelectorAll('table tbody tr').forEach(decorateStudentRow);
        decorateFinanceStudentAvatars(host);
        return;
      }
      host.classList.toggle('lqe-waitlist-readable',waitlist);
      const type = waitlist ? 'waitlist' : 'students';
      await loadRecords(type);
      if (waitlist) await loadRecords('students');
      if (!waitlist) await loadAttendance();
      const selector = waitlist ? '.waitlist-table,table.data-table' : '.student-table,table.data-table';
      host.querySelectorAll(selector).forEach(table => {
        table.classList.add('lqe-directory-table','lqe-spreadsheet-table',waitlist ? 'lqe-spreadsheet-waitlist' : 'lqe-spreadsheet-students');
        if (!table.parentElement?.classList.contains('lqe-spreadsheet-scroll')) {
          const wrapper = document.createElement('div');
          wrapper.className = 'lqe-spreadsheet-scroll';
          table.parentNode.insertBefore(wrapper,table);
          wrapper.appendChild(table);
        }
        table.querySelectorAll('tbody tr').forEach(row => {
          makeAvatar(row,type);
          if (!waitlist) renderStudentIndicators(row,findRecord(type,row));
        });
      });
    });
  }

  const host = root();
  if (host) new MutationObserver(schedule).observe(host,{childList:true,subtree:true});
  decorateProfileAvatarFallbacks();
  document.addEventListener('error',handleExternalAvatarImageError,true);
  const profileObserver = new MutationObserver(decorateProfileAvatarFallbacks);
  const sidebarAvatar = document.getElementById('sidebar-avatar');
  const modalRoot = document.getElementById('modal-root');
  if (sidebarAvatar) profileObserver.observe(sidebarAvatar,{childList:true,subtree:true});
  if (modalRoot) profileObserver.observe(modalRoot,{childList:true,subtree:true});
  document.addEventListener('click',event => {
    const nav = event.target.closest('#sidebar .nav-item[data-page]');
    if (nav) window.setTimeout(schedule,180);
  });
  document.addEventListener('submit',event => {
    if (!activePage('students') && !activePage('waitlist')) return;
    loaded.delete(activePage('waitlist') ? 'waitlist' : 'students');
    window.setTimeout(schedule,500);
  },true);
  window.addEventListener('lqe-news-db-ready',schedule);
  schedule();
})();