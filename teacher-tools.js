/* Ferramentas rápidas para todas as contas autenticadas: calculadora, lembretes e bloco de notas. */
(() => {
'use strict';
if(window.__lqeTeacherToolsBooted && document.getElementById('lqe-tools-launcher')?.dataset.lqeHandlersReady==='1')return;
window.__lqeTeacherToolsBooted=true;
(async()=>{
 try{
  const db=window.lqeNewsDb;
  let user={id:'local'};
  try{
   const auth=db?.auth?.getSession ? await db.auth.getSession() : null;
   user=auth?.data?.session?.user || auth?.data?.user || user;
  }catch(authError){console.warn('[Ferramentas] Não foi possível consultar a sessão; abrindo as ferramentas locais.',authError)}
  if(window.__lqeTeacherToolsReady && document.getElementById('lqe-tools-launcher')?.dataset.lqeHandlersReady==='1')return;
  document.getElementById('lqe-tools-launcher')?.remove();
  document.getElementById('lqe-tools-panel')?.remove();
  document.getElementById('lqe-tools-style')?.remove();
  start(user);
  window.__lqeTeacherToolsReady=true;
 }catch(error){
  console.error('[Ferramentas] Falha ao iniciar:',error);
  window.__lqeTeacherToolsBooted=false;
 }
})();
function start(user){
 const key='lqe_teacher_tools_v1_'+String(user.id||'teacher');
 const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(key+'_'+name))??fallback}catch(_){return fallback}};
 const write=(name,value)=>{try{localStorage.setItem(key+'_'+name,JSON.stringify(value))}catch(e){console.warn('[Ferramentas] Falha ao salvar localmente.',e)}};
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const reminders=read('reminders',[]);let notes=read('notes','');
 const css=[
 '#lqe-tools-launcher{position:relative;right:auto;bottom:auto;z-index:20;width:34px;height:34px;min-width:34px;padding:0;border:1px solid #e0e8e2;border-radius:10px;background:#fff;color:#315d44;box-shadow:none;display:inline-grid;place-items:center;cursor:pointer;transition:background .16s,border-color .16s}',
 '#lqe-tools-launcher:hover{transform:none;background:#f3f7f4;border-color:#bfd2c4}#lqe-tools-launcher svg{width:17px;height:17px}',
 '#lqe-tools-panel{position:absolute;top:calc(100% + 9px);right:0;bottom:auto;z-index:99981;width:min(390px,calc(100vw - 28px));max-height:min(690px,calc(100dvh - 100px));overflow:auto;background:#fff;border:1px solid #e5ebe7;border-radius:18px;box-shadow:0 18px 60px #102b2430;color:#25382e;font-family:inherit}#lqe-tools-panel[hidden]{display:none}',
 '.lqe-tools-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:16px 18px;background:#fff;border-bottom:1px solid #edf1ee}.lqe-tools-head strong{font-size:14px;font-weight:800}.lqe-tools-head small{display:block;margin-top:3px;color:#829087;font-size:10px}.lqe-tools-close{width:30px;height:30px;border:0;border-radius:9px;background:#f2f5f3;color:#526359;font-size:18px;cursor:pointer}.lqe-tools-body{padding:16px 18px 19px}',
 '.lqe-tools-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.lqe-tools-choice{min-height:100px;padding:14px 8px;border:1px solid #e6ece8;border-radius:13px;background:#fff;color:#30463a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;cursor:pointer;font:inherit}.lqe-tools-choice:hover{background:#f5f8f5;border-color:#cddbd1}.lqe-tools-choice svg{width:25px;height:25px;color:#397451}.lqe-tools-choice b{font-size:11px}',
 '.lqe-tools-back{border:0;background:transparent;color:#52765f;padding:0;margin:0 0 14px;font-size:11px;font-weight:750;cursor:pointer}.lqe-tools-section-title{margin:0 0 5px;font-size:17px;font-weight:800;color:#263b30}.lqe-tools-muted{margin:0 0 15px;color:#849188;font-size:11px;line-height:1.5}',
 '.lqe-tools-field{display:grid;gap:6px;margin:0 0 12px}.lqe-tools-field label{font-size:10px;font-weight:750;color:#617168}.lqe-tools-field input,.lqe-tools-field textarea,.lqe-tools-field select{width:100%;min-width:0;box-sizing:border-box;border:1px solid #dfe7e1;border-radius:9px;background:#fff;padding:10px 11px;color:#293c31;font:inherit;font-size:13px;outline:none}.lqe-tools-field input:focus,.lqe-tools-field textarea:focus{border-color:#6c9a7b;box-shadow:0 0 0 3px #6c9a7b1c}.lqe-tools-field textarea{min-height:210px;resize:vertical;line-height:1.55}',
 '.lqe-tools-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lqe-tools-primary{width:100%;border:0;border-radius:9px;background:#285b40;color:#fff;padding:11px 13px;font-size:12px;font-weight:750;cursor:pointer}.lqe-tools-secondary{border:1px solid #dfe7e1;border-radius:9px;background:#fff;color:#496052;padding:9px 11px;font-size:11px;font-weight:700;cursor:pointer}.lqe-tools-result{margin-top:12px;padding:12px;border-radius:10px;background:#f1f6f2;color:#2f6844;font-size:13px;font-weight:800;overflow-wrap:anywhere}',
 '.lqe-tools-tabs{display:flex;gap:6px;margin:0 0 13px;padding:4px;background:#f3f6f4;border-radius:10px}.lqe-tools-tab{flex:1;border:0;border-radius:7px;background:transparent;padding:8px 5px;color:#738178;font-size:10px;font-weight:750;cursor:pointer}.lqe-tools-tab[aria-selected="true"]{background:#fff;color:#2e6744;box-shadow:0 1px 4px #1c39200f}',
 '.lqe-tools-reminder{display:flex;align-items:flex-start;gap:9px;padding:10px 0;border-bottom:1px solid #edf1ee}.lqe-tools-reminder div{min-width:0;flex:1}.lqe-tools-reminder b{display:block;font-size:11px;color:#34483b;overflow-wrap:anywhere}.lqe-tools-reminder small{display:block;margin-top:3px;color:#849188;font-size:10px}.lqe-tools-delete{border:0;background:#f8eeee;color:#a34e4e;border-radius:7px;padding:6px 8px;font-size:10px;cursor:pointer}',
 '.lqe-calc-shell{padding:7px;border:1px solid #e7ece8;border-radius:13px;background:#f7f9f7}.lqe-calc-display{min-height:54px;padding:6px 9px;margin-bottom:7px;border-radius:9px;background:#fff;border:1px solid #e5ebe6;text-align:right}.lqe-calc-display small{display:block;color:#91a096;font-size:8px;font-weight:800;letter-spacing:.1em}.lqe-calc-display input{width:100%;border:0!important;box-shadow:none!important;outline:0;text-align:right;font-size:19px!important;font-weight:650;padding:6px 0 2px!important;color:#263b30}.lqe-calc-display #lqe-calc-result{min-height:12px;color:#36734c;font-size:10px;font-weight:750}.lqe-calc-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.lqe-calc-keys button{min-height:32px;border:1px solid #e5ebe6;border-radius:8px;background:#fff;color:#31443a;font-size:14px;font-weight:650;cursor:pointer}.lqe-calc-keys button:active{transform:scale(.97);background:#edf3ee}.lqe-calc-keys button.operator{background:#edf3ee;color:#2c6943;border-color:#e0e9e1}.lqe-calc-keys button.utility{background:#e7eee8;color:#496354;font-size:11px}.lqe-calc-keys button.equals{background:#285b40;color:#fff;border-color:#285b40;font-size:18px}',
 '.lqe-tools-toast{position:fixed;right:24px;bottom:90px;z-index:99990;width:min(340px,calc(100vw - 32px));padding:15px 16px;border:1px solid #dce9df;border-radius:13px;background:#fff;box-shadow:0 12px 36px #102b2430;color:#263b30}.lqe-tools-toast b{display:block;font-size:12px;margin-bottom:4px}.lqe-tools-toast p{margin:0;color:#637369;font-size:11px;line-height:1.45}',
 '@media(max-width:600px){#lqe-tools-launcher{right:auto;bottom:auto;width:32px;height:32px;min-width:32px;border-radius:9px}#lqe-tools-panel{top:calc(100% + 8px);right:-4px;bottom:auto;max-height:calc(100dvh - 94px)}.lqe-tools-body{padding:14px}.lqe-tools-toast{right:12px;bottom:76px}}'
 ].join('');
 const style=document.createElement('style');style.id='lqe-tools-style';style.textContent=css;document.head.appendChild(style);
 let anchor=document.querySelector('.lqe-tools-anchor');
 if(!anchor){
  anchor=document.createElement('div');anchor.className='lqe-tools-anchor';
  const actions=document.querySelector('.topbar-actions');
  const languagePicker=document.querySelector('.system-language-picker');
  if(actions)actions.insertBefore(anchor,languagePicker||null);else document.body.appendChild(anchor);
 }
 const launcher=document.getElementById('lqe-tools-launcher')||document.createElement('button');
 launcher.id='lqe-tools-launcher';launcher.type='button';launcher.title='Ferramentas';launcher.className='icon-button';launcher.setAttribute('aria-label','Abrir ferramentas');launcher.setAttribute('aria-controls','lqe-tools-panel');launcher.setAttribute('aria-expanded','false');
 launcher.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4L14 13l-3-3z"/><path d="m15 5 4-4 4 4-4 4"/></svg>';
 if(!launcher.isConnected)anchor.appendChild(launcher);
 const panel=document.createElement('section');panel.id='lqe-tools-panel';panel.hidden=true;panel.setAttribute('aria-label','Ferramentas do professor');panel.innerHTML='<header class="lqe-tools-head"><div><strong>Ferramentas</strong><small>Seu apoio rápido durante os atendimentos</small></div><button class="lqe-tools-close" type="button" aria-label="Fechar">×</button></header><div class="lqe-tools-body" id="lqe-tools-content"></div>';anchor.appendChild(panel);
 const body=panel.querySelector('#lqe-tools-content');
 const icons={
 calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>',doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 3h10l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M17 3v5h4M9 13h7M9 17h7"/></svg>'
 };
 const back='<button class="lqe-tools-back" type="button" data-tools-home>Todas as ferramentas</button>';
 function home(){body.innerHTML='<div class="lqe-tools-grid"><button class="lqe-tools-choice" type="button" data-tool="calc">'+icons.calc+'<b>Calculadora</b></button><button class="lqe-tools-choice" type="button" data-tool="reminders">'+icons.clock+'<b>Lembretes</b></button><button class="lqe-tools-choice" type="button" data-tool="notes">'+icons.note+'<b>Bloco de notas</b></button></div>';}
 function calcView(){
 body.innerHTML=back+'<h3 class="lqe-tools-section-title">Calculadora</h3><p class="lqe-tools-muted">Use o teclado ou digite uma expressão.</p><div class="lqe-tools-tabs"><button class="lqe-tools-tab" data-calc-tab="general" aria-selected="true">Calculadora</button><button class="lqe-tools-tab" data-calc-tab="fees" aria-selected="false">Taxas da maquininha</button></div>'+
 '<div id="lqe-calc-general"><div class="lqe-calc-shell"><div class="lqe-calc-display"><small>EXPRESSÃO</small><input id="lqe-calc-expression" aria-label="Visor da calculadora" placeholder="0" autocomplete="off" inputmode="decimal"><div id="lqe-calc-result" aria-live="polite"></div></div><div class="lqe-calc-keys">'+
 '<button class="utility" data-calc-key="C">AC</button><button class="utility" data-calc-key="back">⌫</button><button class="utility" data-calc-key="%">%</button><button class="operator" data-calc-key="/">÷</button>'+
 '<button data-calc-key="7">7</button><button data-calc-key="8">8</button><button data-calc-key="9">9</button><button class="operator" data-calc-key="*">×</button>'+
 '<button data-calc-key="4">4</button><button data-calc-key="5">5</button><button data-calc-key="6">6</button><button class="operator" data-calc-key="-">−</button>'+
 '<button data-calc-key="1">1</button><button data-calc-key="2">2</button><button data-calc-key="3">3</button><button class="operator" data-calc-key="+">+</button>'+
 '<button class="utility" data-calc-key="(">(</button><button data-calc-key="0">0</button><button data-calc-key=".">,</button><button class="operator" data-calc-key=")">)</button>'+
 '<button class="utility" data-calc-key="sqrt(">√</button><button class="utility" data-calc-key="^">xʸ</button><button class="utility" data-calc-key="!">x!</button><button class="equals" data-calc-run>=</button></div></div><p class="lqe-tools-muted" style="margin-top:10px">Também aceita funções como sqrt(81), sin(30), log(100) e pi.</p></div>'+
 '<div id="lqe-calc-fees" hidden><div class="lqe-tools-field"><label for="lqe-fee-target">Quanto você quer receber (R$)</label><input id="lqe-fee-target" type="number" min="0" step="0.01" placeholder="Ex.: 500"></div><div class="lqe-tools-row"><div class="lqe-tools-field"><label for="lqe-fee-rate">Taxa da maquininha (%)</label><input id="lqe-fee-rate" type="number" min="0" max="99.99" step="0.01" placeholder="Ex.: 3,49"></div><div class="lqe-tools-field"><label for="lqe-fee-fixed">Taxa fixa (R$)</label><input id="lqe-fee-fixed" type="number" min="0" step="0.01" value="0"></div></div><div class="lqe-tools-field"><label for="lqe-fee-installments">Número de parcelas</label><select id="lqe-fee-installments"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option><option>9</option><option>10</option><option>11</option><option>12</option></select></div><button class="lqe-tools-primary" type="button" data-fee-run>Calcular valor a cobrar</button><div id="lqe-fee-result" aria-live="polite"></div><p class="lqe-tools-muted" style="margin-top:10px">Informe a taxa real da operadora. Nenhuma taxa é presumida.</p></div>';
 }
 function parseMath(input){
 const source=String(input||'').replace(/,/g,'.').replace(/\s+/g,'');if(!source||source.length>240)throw Error('Digite uma expressão válida.');
 const tokens=source.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-zA-Z]+|[()+\-*/^%!]/g);if(!tokens||tokens.join('')!==source)throw Error('Há caracteres ou operadores não reconhecidos.');let pos=0;
 const peek=()=>tokens[pos],take=()=>tokens[pos++];
 const factorial=n=>{if(!Number.isInteger(n)||n<0||n>170)throw Error('Fatorial aceita inteiros de 0 a 170.');let r=1;for(let i=2;i<=n;i++)r*=i;return r};
 const primary=()=>{const token=take();if(token==='('){const v=expression();if(take()!==')')throw Error('Feche os parênteses.');return v}if(token==='+')return primary();if(token==='-')return-primary();if(!token)throw Error('Expressão incompleta.');if(/^(?:\d|\.)/.test(token))return Number(token);
 const constants={pi:Math.PI,e:Math.E};if(Object.prototype.hasOwnProperty.call(constants,token.toLowerCase()))return constants[token.toLowerCase()];
 if(/^[a-z]+$/i.test(token)){const name=token.toLowerCase();if(take()!=='(')throw Error('Use '+name+'(valor).');const v=expression();if(take()!==')')throw Error('Feche os parênteses da função.');const funcs={sqrt:Math.sqrt,sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),tan:x=>Math.tan(x*Math.PI/180),log:Math.log10,ln:Math.log,abs:Math.abs};if(!funcs[name])throw Error('Função não reconhecida: '+name);if(name==='sqrt'&&v<0)throw Error('Raiz quadrada de número negativo não é real.');if((name==='log'||name==='ln')&&v<=0)throw Error('O logaritmo exige valor positivo.');return funcs[name](v)}throw Error('Expressão inválida.')};
 const postfix=()=>{let v=primary();while(peek()==='%'||peek()==='!'){const op=take();v=op==='%'?v/100:factorial(v)}return v};
 const power=()=>{let v=postfix();if(peek()==='^'){take();v=Math.pow(v,power())}return v};
 const unary=()=>{if(peek()==='+'){take();return unary()}if(peek()==='-'){take();return-unary()}return power()};
 const term=()=>{let v=unary();while(peek()==='*'||peek()==='/'){const op=take(),r=unary();if(op==='/'&&r===0)throw Error('Não é possível dividir por zero.');v=op==='*'?v*r:v/r}return v};
 const expression=()=>{let v=term();while(peek()==='+'||peek()==='-'){const op=take(),r=term();v=op==='+'?v+r:v-r}return v};
 const result=expression();if(pos!==tokens.length)throw Error('Confira a expressão.');if(!Number.isFinite(result))throw Error('O resultado não é um número finito.');return result;
 }
 function remindersView(){
 const sorted=reminders.filter(x=>!x.fired).slice().sort((a,b)=>a.when.localeCompare(b.when));
 body.innerHTML=back+'<h3 class="lqe-tools-section-title">Lembretes</h3><p class="lqe-tools-muted">Agende uma tarefa. O aviso aparece quando chegar o horário, enquanto o sistema estiver aberto.</p><form id="lqe-reminder-form"><div class="lqe-tools-field"><label for="lqe-reminder-text">O que você precisa fazer?</label><input id="lqe-reminder-text" maxlength="180" required placeholder="Ex.: Separar materiais da avaliação"></div><div class="lqe-tools-field"><label for="lqe-reminder-when">Data e horário</label><input id="lqe-reminder-when" type="datetime-local" required></div><button class="lqe-tools-primary" type="submit">Salvar lembrete</button></form><button class="lqe-tools-secondary" type="button" data-reminder-test style="width:100%;margin-top:9px">♪ Testar som</button><p class="lqe-tools-muted" id="lqe-reminder-audio-status" style="margin:7px 0 0">Toque para ativar e testar o aviso sonoro neste navegador.</p><div style="margin-top:17px"><b style="font-size:11px">Próximos lembretes</b><div>'+ (sorted.length?sorted.map(x=>'<div class="lqe-tools-reminder"><div><b>'+esc(x.text)+'</b><small>'+new Date(x.when).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+'</small></div><button class="lqe-tools-delete" type="button" data-reminder-delete="'+esc(x.id)+'">Excluir</button></div>').join(''):'<p class="lqe-tools-muted" style="margin-top:10px">Nenhum lembrete agendado.</p>')+'</div></div>';
 }
 function notesView(){body.innerHTML=back+'<h3 class="lqe-tools-section-title">Bloco de notas</h3><p class="lqe-tools-muted">Anotações salvas automaticamente neste navegador e nesta conta.</p><div class="lqe-tools-field"><label for="lqe-notes-area">Suas anotações</label><textarea id="lqe-notes-area" placeholder="Escreva uma ideia, tarefa ou algo para retomar depois...">'+esc(notes)+'</textarea></div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><small id="lqe-notes-status" style="color:#829087;font-size:10px">Salvo automaticamente</small><button type="button" class="lqe-tools-secondary" data-notes-clear>Limpar bloco</button></div>';}

 function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false')}
 function open(){panel.hidden=false;launcher.setAttribute('aria-expanded','true');home()}
 document.addEventListener('click',event=>{
  const trigger=event.target instanceof Element ? event.target.closest('#lqe-tools-launcher') : null;
  if(!trigger)return;
  event.preventDefault();event.stopPropagation();enableReminderAudio();
  if(panel.hidden)open();else close();
 },true);
 panel.querySelector('.lqe-tools-close').addEventListener('click',close);
 let reminderAudio=null;
 async function getReminderAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;
 if(!reminderAudio)reminderAudio=new Audio();
 if(reminderAudio.state==='suspended'||reminderAudio.state==='interrupted')await reminderAudio.resume();
 return reminderAudio;
 }
 function enableReminderAudio(){getReminderAudio().catch(error=>console.warn('[Lembretes] Não foi possível ativar o áudio:',error));}
 async function playReminderSound(){
 try{
 const ctx=await getReminderAudio();if(!ctx||ctx.state!=='running')throw Error('O áudio do navegador não está ativo.');
 const now=ctx.currentTime;
 // Campainha clássica: dois toques "dim-dom", com harmônicos metálicos e decaimento.
 [[0,880],[0.42,659.25]].forEach(([offset,freq])=>{
 const at=now+offset;
 [[1,0.22,1.15],[2.76,0.075,0.78],[4.07,0.035,0.55]].forEach(([harmonic,volume,decay])=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type='sine';osc.frequency.setValueAtTime(freq*harmonic,at);
 gain.gain.setValueAtTime(0.0001,at);
 gain.gain.exponentialRampToValueAtTime(volume,at+0.012);
 gain.gain.exponentialRampToValueAtTime(0.0001,at+decay);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+decay+0.03);
 });
 });
 return true;
 }catch(error){console.warn('[Lembretes] Falha ao emitir som:',error);return false;}
 }
 function notify(item){playReminderSound().then(ok=>{if(!ok)console.warn('[Lembretes] O aviso visual foi exibido, mas o som não pôde ser reproduzido.');});const toast=document.createElement('div');toast.className='lqe-tools-toast';toast.innerHTML='<b>⏰ Lembrete</b><p>'+esc(item.text)+'</p><button type="button" class="lqe-tools-secondary" data-toast-close style="margin-top:10px">Entendi</button>';toast.querySelector('[data-toast-close]').addEventListener('click',()=>toast.remove());document.body.appendChild(toast);window.setTimeout(()=>toast.remove(),18000);if('Notification'in window&&Notification.permission==='granted'){try{new Notification('Lembrete · Legado que Ensina',{body:item.text})}catch(_){}}}
 function check(){let changed=false;reminders.forEach(x=>{if(!x.fired&&new Date(x.when).getTime()<=Date.now()){x.fired=true;changed=true;notify(x)}});if(changed)write('reminders',reminders)}
 document.addEventListener('click',event=>{if(event.target.closest('[data-toast-close]'))event.target.closest('.lqe-tools-toast')?.remove()});

 
 function showCalcResult(message,isError=false){
  const result=body.querySelector('#lqe-calc-result');
  if(result){result.textContent=message;result.style.color=isError?'#b54747':'#36734c'}
 }
 function runCalculator(){
  const input=body.querySelector('#lqe-calc-expression');if(!input)return;
  try{const value=parseMath(input.value);showCalcResult('= '+value.toLocaleString('pt-BR',{maximumFractionDigits:10}));}
  catch(error){showCalcResult(error?.message||'Expressão inválida.',true)}
 }
 function insertCalculatorKey(value){
  const input=body.querySelector('#lqe-calc-expression');if(!input)return;
  const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;
  if(value==='C'){input.value='';input.focus();showCalcResult('');return}
  if(value==='back'){
   const from=start===end?Math.max(0,start-1):start;
   input.value=input.value.slice(0,from)+input.value.slice(end);
   input.setSelectionRange(from,from);
  }else{
   input.value=input.value.slice(0,start)+value+input.value.slice(end);
   const cursor=start+value.length;input.setSelectionRange(cursor,cursor);
  }
  input.focus();runCalculator();
 }
 function calculateFees(){
  const target=Number(body.querySelector('#lqe-fee-target')?.value);
  const rate=Number(body.querySelector('#lqe-fee-rate')?.value);
  const fixed=Number(body.querySelector('#lqe-fee-fixed')?.value||0);
  const result=body.querySelector('#lqe-fee-result');if(!result)return;
  if(!Number.isFinite(target)||target<=0||!Number.isFinite(rate)||rate<0||rate>=100||!Number.isFinite(fixed)||fixed<0){
   result.className='lqe-tools-result';result.style.color='#b54747';result.textContent='Confira o valor e as taxas informadas.';return;
  }
  const gross=(target+fixed)/(1-rate/100),fee=gross*rate/100+fixed;
  result.className='lqe-tools-result';result.style.color='#2f6844';
  result.innerHTML='<div>Valor a cobrar: '+esc(money(gross))+'</div><small style="display:block;margin-top:5px;font-weight:600">Taxas estimadas: '+esc(money(fee))+' · Você recebe: '+esc(money(target))+'</small>';
 }
 panel.addEventListener('click',async event=>{
  const target=event.target instanceof Element?event.target.closest('button'):null;if(!target)return;
  if(target.matches('[data-tools-home]')){home();return}
  const tool=target.closest('[data-tool]')?.dataset.tool;
  if(tool==='calc'){calcView();return}
  if(tool==='reminders'){remindersView();return}
  if(tool==='notes'){notesView();return}
  const key=target.closest('[data-calc-key]')?.dataset.calcKey;
  if(key!==undefined){insertCalculatorKey(key);return}
  if(target.matches('[data-calc-run]')){runCalculator();return}
  const tab=target.closest('[data-calc-tab]');
  if(tab){
   const selected=tab.dataset.calcTab;
   body.querySelectorAll('[data-calc-tab]').forEach(button=>button.setAttribute('aria-selected',button===tab?'true':'false'));
   const general=body.querySelector('#lqe-calc-general'),fees=body.querySelector('#lqe-calc-fees');
   if(general)general.hidden=selected!=='general';
   if(fees)fees.hidden=selected!=='fees';
   return;
  }
  if(target.matches('[data-fee-run]')){calculateFees();return}
  if(target.matches('[data-reminder-test]')){
   const status=body.querySelector('#lqe-reminder-audio-status');
   const ok=await playReminderSound();
   if(status)status.textContent=ok?'Som de campainha ativado. O lembrete emitirá o mesmo aviso.':'O navegador bloqueou o áudio. Clique novamente ou confira as permissões de som.';
   return;
  }
  const deleteId=target.closest('[data-reminder-delete]')?.dataset.reminderDelete;
  if(deleteId){
   const index=reminders.findIndex(item=>String(item.id)===String(deleteId));
   if(index>=0){reminders.splice(index,1);write('reminders',reminders);remindersView()}
   return;
  }
  if(target.matches('[data-notes-clear]')){notes='';write('notes',notes);notesView();return}
 });
 panel.addEventListener('submit',event=>{
  if(event.target?.id!=='lqe-reminder-form')return;
  event.preventDefault();
  const textValue=String(body.querySelector('#lqe-reminder-text')?.value||'').trim();
  const dateValue=String(body.querySelector('#lqe-reminder-when')?.value||'').trim();
  const when=new Date(dateValue);
  if(!textValue||!dateValue||Number.isNaN(when.getTime())){toastReminder('Confira a descrição e a data do lembrete.');return}
  if(when.getTime()<=Date.now()){toastReminder('Escolha um horário futuro para o lembrete.');return}
  const id=window.crypto?.randomUUID?.()||('rem-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));
  reminders.push({id,text:textValue,when:when.toISOString(),fired:false});
  write('reminders',reminders);remindersView();toastReminder('Lembrete salvo.');
 });
 panel.addEventListener('input',event=>{
  if(event.target?.id==='lqe-notes-area'){
   notes=event.target.value;write('notes',notes);
   const status=body.querySelector('#lqe-notes-status');if(status)status.textContent='Salvo automaticamente';
  }
 });
 panel.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&event.target?.id==='lqe-calc-expression'){event.preventDefault();runCalculator()}
 });
 function toastReminder(message){
  const toast=document.createElement('div');toast.className='lqe-tools-toast';toast.textContent=message;
  document.body.appendChild(toast);window.setTimeout(()=>toast.remove(),3200);
 }

 function tidyAgendaButton(){
 document.querySelectorAll('button,a,[role="button"]').forEach(el=>{
 const label=(el.textContent||'').replace(/[←→➜➔]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
 if(label==='ver agenda'||label==='ver agenda completa'){
 el.style.setProperty('display','flex','important');el.style.setProperty('align-items','center','important');el.style.setProperty('justify-content','center','important');el.style.setProperty('text-align','center','important');el.style.setProperty('gap','0','important');
 el.querySelectorAll('svg').forEach(svg=>svg.remove());const clean=el.textContent.replace(/[←→➜➔]/g,'').trim();if(el.textContent!==clean)el.textContent=clean;
 }
 });
 }
 tidyAgendaButton();new MutationObserver(tidyAgendaButton).observe(document.body,{childList:true,subtree:true});
 launcher.dataset.lqeHandlersReady='1';
 home();check();window.setInterval(check,12000);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden)close()});
}
})();