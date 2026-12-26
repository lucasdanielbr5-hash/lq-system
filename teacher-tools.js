/* Ferramentas rápidas para todas as contas autenticadas: calculadora, lembretes e bloco de notas. */
(() => {
'use strict';
if(window.__lqeTeacherToolsBooted)return;window.__lqeTeacherToolsBooted=true;
const wait=window.setInterval(async()=>{
 const db=window.lqeNewsDb;if(!db||window.__lqeTeacherToolsReady)return;
 try{const auth=await db.auth.getUser();const user=auth?.data?.user;if(!user)return;window.__lqeTeacherToolsReady=true;window.clearInterval(wait);start(user);}
 catch(error){console.warn('[Ferramentas] Validação de acesso:',error);}
},700);
function start(user){
 const key='lqe_teacher_tools_v1_'+String(user.id||'teacher');
 const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(key+'_'+name))??fallback}catch(_){return fallback}};
 const write=(name,value)=>{try{localStorage.setItem(key+'_'+name,JSON.stringify(value))}catch(e){console.warn('[Ferramentas] Falha ao salvar localmente.',e)}};
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const reminders=read('reminders',[]);let notes=read('notes','');
 const css=[
 '#lqe-tools-launcher{position:fixed;right:24px;bottom:24px;z-index:99980;width:54px;height:54px;border:0;border-radius:18px;background:#173f32;color:#fff;box-shadow:0 8px 28px #102b2440;display:grid;place-items:center;cursor:pointer;transition:transform .18s}',
 '#lqe-tools-launcher:hover{transform:translateY(-3px)}#lqe-tools-launcher svg{width:23px;height:23px}',
 '#lqe-tools-panel{position:fixed;right:24px;bottom:90px;z-index:99981;width:min(390px,calc(100vw - 28px));max-height:min(690px,calc(100vh - 120px));overflow:auto;background:#fff;border:1px solid #e5ebe7;border-radius:18px;box-shadow:0 18px 60px #102b2430;color:#25382e;font-family:inherit}#lqe-tools-panel[hidden]{display:none}',
 '.lqe-tools-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:16px 18px;background:#fff;border-bottom:1px solid #edf1ee}.lqe-tools-head strong{font-size:14px;font-weight:800}.lqe-tools-head small{display:block;margin-top:3px;color:#829087;font-size:10px}.lqe-tools-close{width:30px;height:30px;border:0;border-radius:9px;background:#f2f5f3;color:#526359;font-size:18px;cursor:pointer}.lqe-tools-body{padding:16px 18px 19px}',
 '.lqe-tools-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.lqe-tools-choice{min-height:100px;padding:14px 8px;border:1px solid #e6ece8;border-radius:13px;background:#fff;color:#30463a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;cursor:pointer;font:inherit}.lqe-tools-choice:hover{background:#f5f8f5;border-color:#cddbd1}.lqe-tools-choice svg{width:25px;height:25px;color:#397451}.lqe-tools-choice b{font-size:11px}',
 '.lqe-tools-back{border:0;background:transparent;color:#52765f;padding:0;margin:0 0 14px;font-size:11px;font-weight:750;cursor:pointer}.lqe-tools-section-title{margin:0 0 5px;font-size:17px;font-weight:800;color:#263b30}.lqe-tools-muted{margin:0 0 15px;color:#849188;font-size:11px;line-height:1.5}',
 '.lqe-tools-field{display:grid;gap:6px;margin:0 0 12px}.lqe-tools-field label{font-size:10px;font-weight:750;color:#617168}.lqe-tools-field input,.lqe-tools-field textarea,.lqe-tools-field select{width:100%;min-width:0;box-sizing:border-box;border:1px solid #dfe7e1;border-radius:9px;background:#fff;padding:10px 11px;color:#293c31;font:inherit;font-size:13px;outline:none}.lqe-tools-field input:focus,.lqe-tools-field textarea:focus{border-color:#6c9a7b;box-shadow:0 0 0 3px #6c9a7b1c}.lqe-tools-field textarea{min-height:210px;resize:vertical;line-height:1.55}',
 '.lqe-tools-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lqe-tools-primary{width:100%;border:0;border-radius:9px;background:#285b40;color:#fff;padding:11px 13px;font-size:12px;font-weight:750;cursor:pointer}.lqe-tools-secondary{border:1px solid #dfe7e1;border-radius:9px;background:#fff;color:#496052;padding:9px 11px;font-size:11px;font-weight:700;cursor:pointer}.lqe-tools-result{margin-top:12px;padding:12px;border-radius:10px;background:#f1f6f2;color:#2f6844;font-size:13px;font-weight:800;overflow-wrap:anywhere}',
 '.lqe-tools-tabs{display:flex;gap:6px;margin:0 0 13px;padding:4px;background:#f3f6f4;border-radius:10px}.lqe-tools-tab{flex:1;border:0;border-radius:7px;background:transparent;padding:8px 5px;color:#738178;font-size:10px;font-weight:750;cursor:pointer}.lqe-tools-tab[aria-selected="true"]{background:#fff;color:#2e6744;box-shadow:0 1px 4px #1c39200f}',
 '.lqe-tools-reminder{display:flex;align-items:flex-start;gap:9px;padding:10px 0;border-bottom:1px solid #edf1ee}.lqe-tools-reminder div{min-width:0;flex:1}.lqe-tools-reminder b{display:block;font-size:11px;color:#34483b;overflow-wrap:anywhere}.lqe-tools-reminder small{display:block;margin-top:3px;color:#849188;font-size:10px}.lqe-tools-delete{border:0;background:#f8eeee;color:#a34e4e;border-radius:7px;padding:6px 8px;font-size:10px;cursor:pointer}',
 '.lqe-calc-shell{padding:7px;border:1px solid #e7ece8;border-radius:13px;background:#f7f9f7}.lqe-calc-display{min-height:54px;padding:6px 9px;margin-bottom:7px;border-radius:9px;background:#fff;border:1px solid #e5ebe6;text-align:right}.lqe-calc-display small{display:block;color:#91a096;font-size:8px;font-weight:800;letter-spacing:.1em}.lqe-calc-display input{width:100%;border:0!important;box-shadow:none!important;outline:0;text-align:right;font-size:19px!important;font-weight:650;padding:6px 0 2px!important;color:#263b30}.lqe-calc-display #lqe-calc-result{min-height:12px;color:#36734c;font-size:10px;font-weight:750}.lqe-calc-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.lqe-calc-keys button{min-height:32px;border:1px solid #e5ebe6;border-radius:8px;background:#fff;color:#31443a;font-size:14px;font-weight:650;cursor:pointer}.lqe-calc-keys button:active{transform:scale(.97);background:#edf3ee}.lqe-calc-keys button.operator{background:#edf3ee;color:#2c6943;border-color:#e0e9e1}.lqe-calc-keys button.utility{background:#e7eee8;color:#496354;font-size:11px}.lqe-calc-keys button.equals{background:#285b40;color:#fff;border-color:#285b40;font-size:18px}',
 '.lqe-tools-toast{position:fixed;right:24px;bottom:90px;z-index:99990;width:min(340px,calc(100vw - 32px));padding:15px 16px;border:1px solid #dce9df;border-radius:13px;background:#fff;box-shadow:0 12px 36px #102b2430;color:#263b30}.lqe-tools-toast b{display:block;font-size:12px;margin-bottom:4px}.lqe-tools-toast p{margin:0;color:#637369;font-size:11px;line-height:1.45}',
 '@media(max-width:600px){#lqe-tools-launcher{right:16px;bottom:16px;width:50px;height:50px;border-radius:16px}#lqe-tools-panel{right:12px;bottom:76px;max-height:calc(100dvh - 94px)}.lqe-tools-body{padding:14px}.lqe-tools-toast{right:12px;bottom:76px}}'
 ].join('');
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const launcher=document.createElement('button');launcher.id='lqe-tools-launcher';launcher.type='button';launcher.title='Ferramentas do professor';launcher.setAttribute('aria-label','Abrir ferramentas do professor');
 launcher.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4L14 13l-3-3z"/><path d="m15 5 4-4 4 4-4 4"/></svg>';document.body.appendChild(launcher);
 const panel=document.createElement('section');panel.id='lqe-tools-panel';panel.hidden=true;panel.setAttribute('aria-label','Ferramentas do professor');panel.innerHTML='<header class="lqe-tools-head"><div><strong>Ferramentas</strong><small>Seu apoio rápido durante os atendimentos</small></div><button class="lqe-tools-close" type="button" aria-label="Fechar">×</button></header><div class="lqe-tools-body" id="lqe-tools-content"></div>';document.body.appendChild(panel);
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

 function close(){panel.hidden=true}function open(){panel.hidden=false;home()}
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
 [0,0.38,0.76].forEach((offset,index)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),at=now+offset;
 osc.type='sine';osc.frequency.setValueAtTime(index===1?988:784,at);
 gain.gain.setValueAtTime(0.0001,at);gain.gain.exponentialRampToValueAtTime(0.28,at+0.025);gain.gain.exponentialRampToValueAtTime(0.0001,at+0.27);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+0.29);
 });
 return true;
 }catch(error){console.warn('[Lembretes] Falha ao emitir som:',error);return false;}
 }
 launcher.addEventListener('click',()=>{enableReminderAudio();panel.hidden?open():close()});panel.querySelector('.lqe-tools-close').addEventListener('click',close);
 document.addEventListener('click',event=>{
 if(event.target.closest('[data-tools-home]')){home();return}
 const choice=event.target.closest('[data-tool]');if(choice){if(choice.dataset.tool==='calc')calcView();if(choice.dataset.tool==='reminders')remindersView();if(choice.dataset.tool==='notes')notesView();return}
 const tab=event.target.closest('[data-calc-tab]');if(tab){panel.querySelectorAll('[data-calc-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===tab)));body.querySelector('#lqe-calc-general').hidden=tab.dataset.calcTab!=='general';body.querySelector('#lqe-calc-fees').hidden=tab.dataset.calcTab!=='fees';return}
 const calcKey=event.target.closest('[data-calc-key]');if(calcKey){const input=body.querySelector('#lqe-calc-expression'),key=calcKey.dataset.calcKey;if(key==='C')input.value='';else if(key==='back')input.value=input.value.slice(0,-1);else input.value+=key;input.focus();body.querySelector('#lqe-calc-result').textContent='';return}if(event.target.closest('[data-calc-run]')){const out=body.querySelector('#lqe-calc-result'),input=body.querySelector('#lqe-calc-expression');try{const result=parseMath(input.value);input.value=String(result);out.textContent='= '+result.toLocaleString('pt-BR',{maximumFractionDigits:10})}catch(e){out.textContent=e.message}return}
 if(event.target.closest('[data-fee-run]')){const target=Number(body.querySelector('#lqe-fee-target').value),rate=Number(body.querySelector('#lqe-fee-rate').value),fixed=Number(body.querySelector('#lqe-fee-fixed').value||0),parts=Number(body.querySelector('#lqe-fee-installments').value),out=body.querySelector('#lqe-fee-result');if(!(target>0)||!Number.isFinite(rate)||rate<0||rate>=100||!Number.isFinite(fixed)||fixed<0){out.className='lqe-tools-muted';out.textContent='Confira o valor desejado e as taxas informadas.';return}const charge=(target+fixed)/(1-rate/100),fee=charge-target;out.className='lqe-tools-result';out.innerHTML='<div>Valor a cobrar: '+money(charge)+'</div><div style="margin-top:5px;font-size:11px;font-weight:600">Taxa estimada: '+money(fee)+' · '+parts+'x de '+money(charge/parts)+'</div><div style="margin-top:5px;font-size:10px;font-weight:500">Valor líquido estimado: '+money(target)+'</div>';return}

 const del=event.target.closest('[data-reminder-delete]');if(del){const i=reminders.findIndex(x=>x.id===del.dataset.reminderDelete);if(i>=0)reminders.splice(i,1);write('reminders',reminders);remindersView();return}
 if(event.target.closest('[data-reminder-test]')){const status=body.querySelector('#lqe-reminder-audio-status');playReminderSound().then(ok=>{if(status)status.textContent=ok?'Som ativado! Você deverá ouvir três bipes.':'Não foi possível tocar. Verifique o volume e as permissões de som do navegador.'});return}
 if(event.target.closest('[data-notes-clear]')){if(confirm('Limpar todas as anotações deste bloco?')){notes='';write('notes',notes);notesView()}return}
 });
 body.addEventListener('submit',event=>{if(event.target.id!=='lqe-reminder-form')return;event.preventDefault();const text=body.querySelector('#lqe-reminder-text').value.trim(),when=body.querySelector('#lqe-reminder-when').value;if(!text||!when)return;const time=new Date(when).getTime();if(!Number.isFinite(time)||time<=Date.now()){alert('Escolha um horário futuro.');return}reminders.push({id:String(Date.now())+'_'+Math.random().toString(36).slice(2,7),text,when:new Date(time).toISOString(),fired:false});write('reminders',reminders);remindersView()});
 body.addEventListener('input',event=>{if(event.target.id==='lqe-notes-area'){notes=event.target.value;write('notes',notes);const status=body.querySelector('#lqe-notes-status');if(status)status.textContent='Salvo agora'}});
 function notify(item){playReminderSound().then(ok=>{if(!ok)console.warn('[Lembretes] O aviso visual foi exibido, mas o som não pôde ser reproduzido.');});const toast=document.createElement('div');toast.className='lqe-tools-toast';toast.innerHTML='<b>⏰ Lembrete</b><p>'+esc(item.text)+'</p><button type="button" class="lqe-tools-secondary" data-toast-close style="margin-top:10px">Entendi</button>';toast.querySelector('[data-toast-close]').addEventListener('click',()=>toast.remove());document.body.appendChild(toast);window.setTimeout(()=>toast.remove(),18000);if('Notification'in window&&Notification.permission==='granted'){try{new Notification('Lembrete · Legado que Ensina',{body:item.text})}catch(_){}}}
 function check(){let changed=false;reminders.forEach(x=>{if(!x.fired&&new Date(x.when).getTime()<=Date.now()){x.fired=true;changed=true;notify(x)}});if(changed)write('reminders',reminders)}
 document.addEventListener('click',event=>{if(event.target.closest('[data-toast-close]'))event.target.closest('.lqe-tools-toast')?.remove()});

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
 home();check();window.setInterval(check,12000);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden)close()});
}
})();