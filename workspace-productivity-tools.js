/* Legado que Ensina — central de ferramentas rápidas */
(() => {
  'use strict';

  const VERSION = '2.4.3';
  const REMINDER_KEY = 'lqe:productivity:v1:reminders:';
  const NOTES_KEY = 'lqe:productivity:v1:notes:';
  const ICONS = {
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"></circle><path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-.9 1-2 1.2-2 2.8"></path><path d="M12 17.2h.01"></path></svg>',
    tools: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3.5 17.5a2.1 2.1 0 0 0 3 3l4.8-4.8a5 5 0 0 0 6.4-6.4l-3 3-3-3 3-3Z"></path><path d="m15.2 4.8 4 4"></path></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"></path></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>',
    calculator: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.8" width="14" height="18.4" rx="2"></rect><path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18.5h.01M12 18.5h3.5"></path></svg>',
    percent: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m19 5-14 14"></path><circle cx="7" cy="7" r="2.5"></circle><circle cx="17" cy="17" r="2.5"></circle></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2.8H6.5A2.5 2.5 0 0 0 4 5.3v13.4a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V9Z"></path><path d="M14 2.8V9h6M8 13h8M8 17h8"></path></svg>'
  };

  let scope = 'browser';
  let reminders = [];
  let noteText = '';
  let modal = null;
  let main = null;
  let activeView = 'home';
  let toastTimer = 0;
  let checkTimer = 0;
  let alarmItem = null;
  let alarmTimer = 0;
  let alarmContext = null;
  let noteWidget = null;
  let noteHidden = false;
  let noteMinimized = false;

  const safeRead = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value == null ? fallback : JSON.parse(value);
    } catch (_) { return fallback; }
  };
  const safeWrite = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  };
  const remindersKey = () => REMINDER_KEY + scope;
  const notesKey = () => NOTES_KEY + scope;
  const noteHiddenKey = () => NOTES_KEY + scope + ':closed';
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const money = value => new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'}).format(Number(value) || 0);
  const localDate = date => {
    const d = date || new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const dateLabel = value => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
  };
  const toast = (title, message) => {
    document.querySelectorAll('.lqe-tools-toast').forEach(el => el.remove());
    const el = document.createElement('div');
    el.className = 'lqe-tools-toast';
    el.innerHTML = '<div><strong>' + escapeHTML(title) + '</strong><p>' + escapeHTML(message) + '</p></div>';
    document.body.appendChild(el);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.remove(), 6500);
  };
  const saveReminders = () => safeWrite(remindersKey(), reminders);
  const saveNotes = () => safeWrite(notesKey(), noteText);

  async function resolveScope() {
    const client = window.lqeNewsDb;
    if (client && client.auth && typeof client.auth.getUser === 'function') {
      try {
        const result = await client.auth.getUser();
        const id = result && result.data && result.data.user && result.data.user.id;
        if (id) scope = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
      } catch (_) {}
    }
    reminders = safeRead(remindersKey(), []);
    if (!Array.isArray(reminders)) reminders = [];
    noteText = safeRead(notesKey(), '');
    noteHidden = safeRead(noteHiddenKey(), false) === true;
    if (typeof noteText !== 'string') noteText = '';
    renderNoteWidget();
    return scope;
  }

  function updateVersionFooter() {
    const footer = document.querySelector('#workspace .app-footer');
    if (footer) {
      footer.textContent = 'Versão ' + VERSION;
      footer.setAttribute('aria-label', 'Versão do sistema ' + VERSION);
    }
    const authVersion = document.querySelector('.auth-side-footer');
    if (authVersion) authVersion.textContent = 'Versão ' + VERSION;
  }

  function ensureToolbar() {
    const actions = document.querySelector('.topbar-actions');
    const profile = document.getElementById('topbar-profile');
    if (!actions || !profile || document.getElementById('lqe-topbar-utilities')) return;
    const group = document.createElement('div');
    group.id = 'lqe-topbar-utilities';
    group.className = 'lqe-topbar-utilities';
    group.innerHTML =
      '<button type="button" class="lqe-utility-button" id="lqe-open-help" aria-label="Ajuda e tutorial passo a passo" title="Ajuda e tutorial">' + ICONS.help + '</button>' +
      '<button type="button" class="lqe-utility-button" id="lqe-open-tools" aria-label="Abrir ferramentas rápidas" title="Ferramentas">' + ICONS.tools + '</button>';
    actions.insertBefore(group, profile);
    group.querySelector('#lqe-open-help').addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('lqe:open-product-tour'));
    });
    group.querySelector('#lqe-open-tools').addEventListener('click', () => openTools('home'));
    renderNoteWidget();
  }

  function modalMarkup() {
    const backdrop = document.createElement('div');
    backdrop.id = 'lqe-tools-backdrop';
    backdrop.className = 'lqe-tools-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML =
      '<section class="lqe-tools-dialog" role="dialog" aria-modal="true" aria-labelledby="lqe-tools-title">' +
        '<header class="lqe-tools-header">' +
          '<div class="lqe-tools-title"><small>Área de apoio</small><h2 id="lqe-tools-title">Ferramentas rápidas</h2><p>Recursos para organizar sua rotina de trabalho.</p></div>' +
          '<button type="button" class="lqe-tools-close" id="lqe-tools-close" aria-label="Fechar ferramentas">' + ICONS.close + '</button>' +
        '</header><div class="lqe-tools-main" id="lqe-tools-main"></div></section>';
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', event => { if (event.target === backdrop) closeTools(); });
    backdrop.querySelector('#lqe-tools-close').addEventListener('click', closeTools);
    modal = backdrop;
    main = backdrop.querySelector('#lqe-tools-main');
    return backdrop;
  }

  function ensureModal() {
    if (!modal || !modal.isConnected) modalMarkup();
  }

  function openTools(view) {
    ensureModal();
    activeView = view || 'home';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lqe-tools-open');
    renderView(activeView);
    const close = modal.querySelector('#lqe-tools-close');
    if (close) close.focus({preventScroll:true});
  }

  function closeTools() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lqe-tools-open');
    const trigger = document.getElementById('lqe-open-tools');
    if (trigger) trigger.focus({preventScroll:true});
  }

  function homeView() {
    const cards = [
      ['calculator','Calculadora','Operações básicas para o dia a dia.',ICONS.calculator],
      ['fees','Calcular taxas','Veja quanto será descontado e quanto receberá.',ICONS.percent],
      ['reminder','Criar lembrete','Agende um aviso para um dia e horário.',ICONS.bell],
      ['notes','Bloco de notas','Anote informações e mantenha tudo salvo.',ICONS.note]
    ];
    main.innerHTML = '<div class="lqe-tools-home">' + cards.map(item =>
      '<button type="button" class="lqe-tool-card" data-tool="' + item[0] + '">' +
        '<span class="lqe-tool-card-icon">' + item[3] + '</span><span class="lqe-tool-card-copy"><strong>' + item[1] + '</strong><small>' + item[2] + '</small></span></button>'
    ).join('') + '</div>';
    main.querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', () => renderView(button.dataset.tool)));
  }

  function viewShell(title, intro, body) {
    main.innerHTML =
      '<section class="lqe-tool-view">' +
        '<button type="button" class="lqe-tool-back">' + ICONS.back + ' Todas as ferramentas</button>' +
        '<h3>' + title + '</h3><p class="lqe-tool-view-intro">' + intro + '</p>' + body +
      '</section>';
    main.querySelector('.lqe-tool-back').addEventListener('click', () => renderView('home'));
  }

  function renderCalculator() {
    viewShell('Calculadora','Faça contas rápidas sem sair da tela atual.',
      '<div class="lqe-calculator"><input class="lqe-calculator-display" id="lqe-calculator-display" type="text" inputmode="decimal" aria-label="Expressão da calculadora" placeholder="0" readonly>' +
      '<div class="lqe-calculator-keys">' +
      ['C','⌫','(',')','7','8','9','÷','4','5','6','×','1','2','3','−','0',',','.','+','='].map(key => '<button type="button" data-key="' + key + '">' + key + '</button>').join('') +
      '</div><p class="lqe-tool-note-status" id="lqe-calculator-status" aria-live="polite">Use os botões para montar a operação.</p></div>');
    const display = main.querySelector('#lqe-calculator-display');
    const status = main.querySelector('#lqe-calculator-status');
    let expression = '';
    const paint = () => { display.value = expression.replace(/\*/g,' × ').replace(/\//g,' ÷ ').replace(/-/g,' − ').replace(/\./g,','); };
    main.querySelectorAll('[data-key]').forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.key;
      if (key === 'C') { expression = ''; status.textContent = 'Operação limpa.'; paint(); return; }
      if (key === '⌫') { expression = expression.slice(0,-1); paint(); return; }
      if (key === '=') {
        try {
          const result = calculateExpression(expression);
          expression = String(Number(result.toFixed(8)));
          status.textContent = 'Resultado calculado.';
          paint();
        } catch (_) {
          status.textContent = 'Confira a operação e tente novamente.';
        }
        return;
      }
      const mapped = key === '÷' ? '/' : key === '×' ? '*' : key === '−' ? '-' : key === ',' ? '.' : key;
      if (/^[0-9.]$/.test(mapped) || /^[+\-*/()]$/.test(mapped)) {
        expression += mapped;
        status.textContent = ' ';
        paint();
      }
    }));
  }

  function calculateExpression(source) {
    const text = String(source || '').replace(/\s/g,'');
    if (!text || !/^[0-9.+\-*/()]+$/.test(text)) throw new Error('invalid');
    let pos = 0;
    function number() {
      if (text[pos] === '+') { pos++; return number(); }
      if (text[pos] === '-') { pos++; return -number(); }
      if (text[pos] === '(') {
        pos++;
        const value = expression();
        if (text[pos] !== ')') throw new Error('parenthesis');
        pos++;
        return value;
      }
      const match = text.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (!match) throw new Error('number');
      pos += match[0].length;
      return Number(match[0]);
    }
    function term() {
      let value = number();
      while (text[pos] === '*' || text[pos] === '/') {
        const op = text[pos++];
        const right = number();
        if (op === '/' && right === 0) throw new Error('division');
        value = op === '*' ? value * right : value / right;
      }
      return value;
    }
    function expression() {
      let value = term();
      while (text[pos] === '+' || text[pos] === '-') {
        const op = text[pos++];
        const right = term();
        value = op === '+' ? value + right : value - right;
      }
      return value;
    }
    const result = expression();
    if (pos !== text.length || !Number.isFinite(result)) throw new Error('invalid');
    return result;
  }

  function renderFees() {
    viewShell('Calcular taxas','Informe o valor da cobrança e as taxas da operadora ou do meio de pagamento.',
      '<div class="lqe-tool-grid">' +
        '<div class="lqe-tool-field"><label for="lqe-fee-amount">Valor cobrado (R$)</label><input id="lqe-fee-amount" type="number" min="0" step="0.01" placeholder="120,00" inputmode="decimal"></div>' +
        '<div class="lqe-tool-field"><label for="lqe-fee-rate">Taxa percentual (%)</label><input id="lqe-fee-rate" type="number" min="0" step="0.01" placeholder="3,49" inputmode="decimal"></div>' +
        '<div class="lqe-tool-field"><label for="lqe-fee-fixed">Taxa fixa (R$)</label><input id="lqe-fee-fixed" type="number" min="0" step="0.01" placeholder="0,00" inputmode="decimal"></div>' +
      '</div><div class="lqe-tool-result"><div><small>Total de taxas</small><strong id="lqe-fee-total">R$ 0,00</strong></div><div><small>Valor líquido a receber</small><strong id="lqe-fee-net">R$ 0,00</strong></div></div>' +
      '<p class="lqe-tool-note-status">Simulação estimada. Confira as condições da operadora antes de cobrar.</p>');
    const amount = main.querySelector('#lqe-fee-amount');
    const rate = main.querySelector('#lqe-fee-rate');
    const fixed = main.querySelector('#lqe-fee-fixed');
    const total = main.querySelector('#lqe-fee-total');
    const net = main.querySelector('#lqe-fee-net');
    const update = () => {
      const gross = Math.max(0,Number(amount.value)||0);
      const percent = Math.max(0,Number(rate.value)||0);
      const fixedFee = Math.max(0,Number(fixed.value)||0);
      const fee = gross * percent / 100 + fixedFee;
      total.textContent = money(fee);
      net.textContent = money(Math.max(0,gross-fee));
    };
    [amount,rate,fixed].forEach(input => input.addEventListener('input',update));
    update();
  }

  function renderReminder() {
    const today = localDate();
    const upcoming = reminders.filter(item => !item.deleted).sort((a,b) => a.at.localeCompare(b.at));
    viewShell('Criar lembrete','Escolha o que precisa lembrar e defina o dia e o horário do aviso.',
      '<form id="lqe-reminder-form">' +
        '<div class="lqe-tool-field"><label for="lqe-reminder-title">O que você precisa lembrar?</label><input id="lqe-reminder-title" name="title" maxlength="120" required placeholder="Ex.: Tenho um compromisso"></div>' +
        '<div class="lqe-tool-grid" style="margin-top:13px"><div class="lqe-tool-field"><label for="lqe-reminder-date">Data</label><input id="lqe-reminder-date" name="date" type="date" min="' + today + '" value="' + today + '" required></div>' +
        '<div class="lqe-tool-field"><label for="lqe-reminder-time">Horário</label><input id="lqe-reminder-time" name="time" type="time" value="14:00" required></div></div>' +
        '<div class="lqe-tool-actions"><button type="submit" class="lqe-tool-primary">' + ICONS.bell + ' Salvar lembrete</button><button type="button" class="lqe-tool-secondary" id="lqe-reminder-permission">Ativar notificações</button></div></form>' +
        '<div class="lqe-reminder-list" id="lqe-reminder-list">' + renderReminderRows(upcoming) + '</div>' +
        '<p class="lqe-tool-note-status">Os avisos ficam salvos neste dispositivo e são verificados enquanto o sistema estiver aberto.</p>');
    main.querySelector('#lqe-reminder-form').addEventListener('submit', createReminder);
    main.querySelector('#lqe-reminder-permission').addEventListener('click', requestNotificationPermission);
    main.querySelectorAll('[data-delete-reminder]').forEach(button => button.addEventListener('click', () => deleteReminder(button.dataset.deleteReminder)));
  }

  function renderReminderRows(items) {
    if (!items.length) return '<p class="lqe-tool-note-status">Nenhum lembrete cadastrado.</p>';
    return items.map(item =>
      '<div class="lqe-reminder-row"><div><strong>' + escapeHTML(item.title) + '</strong><small>' + escapeHTML(dateLabel(item.at)) + (item.notified ? ' · Avisado' : '') + '</small></div>' +
      '<button type="button" class="lqe-reminder-delete" data-delete-reminder="' + escapeHTML(item.id) + '">Excluir</button></div>'
    ).join('');
  }

  async function requestNotificationPermission() {
    if (!('Notification' in window)) {
      toast('Notificações indisponíveis','Este navegador não oferece notificações. O aviso aparecerá dentro do sistema.');
      return false;
    }
    try {
      const result = await Notification.requestPermission();
      toast(result === 'granted' ? 'Notificações ativadas' : 'Permissão não concedida',
        result === 'granted' ? 'O navegador poderá exibir os avisos quando chegar o horário.' : 'Os avisos continuarão visíveis dentro do sistema enquanto ele estiver aberto.');
      return result === 'granted';
    } catch (_) {
      toast('Não foi possível ativar','Confira as permissões de notificação do navegador.');
      return false;
    }
  }

  async function createReminder(event) {
    event.preventDefault();
    const title = main.querySelector('#lqe-reminder-title').value.trim();
    const date = main.querySelector('#lqe-reminder-date').value;
    const time = main.querySelector('#lqe-reminder-time').value;
    const at = new Date(date + 'T' + time + ':00');
    if (!title || !date || !time || Number.isNaN(at.getTime())) {
      toast('Confira os campos','Preencha a descrição, a data e o horário do lembrete.');
      return;
    }
    if (at.getTime() <= Date.now()) {
      toast('Horário inválido','Escolha um horário futuro para receber o aviso.');
      return;
    }
    reminders.push({id:'r-' + Date.now() + '-' + Math.random().toString(36).slice(2,7),title,at:at.toISOString(),notified:false,createdAt:new Date().toISOString()});
    if (!saveReminders()) {
      reminders.pop();
      toast('Não foi possível salvar','O armazenamento local do navegador está indisponível ou cheio.');
      return;
    }
    if ('Notification' in window && Notification.permission === 'default') await requestNotificationPermission();
    toast('Lembrete salvo', 'Você será avisado em ' + at.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}) + '.');
    renderReminder();
  }

  function deleteReminder(id) {
    reminders = reminders.filter(item => item.id !== id);
    saveReminders();
    renderReminder();
  }

  function renderNotes() {
    noteMinimized = false;
    renderNoteWidget();
    viewShell('Bloco de notas','Anote ideias e lembretes rápidos. O conteúdo é salvo automaticamente neste dispositivo.',
      '<div class="lqe-tool-field"><label for="lqe-notes-text">Suas anotações</label><textarea id="lqe-notes-text" maxlength="20000" placeholder="Escreva aqui...">' + escapeHTML(noteText) + '</textarea></div>' +
      '<p class="lqe-tool-note-status" id="lqe-notes-status" aria-live="polite">Salvo neste dispositivo.</p>' +
      '<div class="lqe-tool-actions"><button type="button" class="lqe-tool-secondary" id="lqe-notes-clear">Limpar anotações</button></div>');
    const field = main.querySelector('#lqe-notes-text');
    const status = main.querySelector('#lqe-notes-status');
    let saveTimer = 0;
    field.addEventListener('input', () => {
      noteText = field.value;
      noteHidden = false;
      safeWrite(noteHiddenKey(), false);
      renderNoteWidget();
      status.textContent = 'Salvando...';
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        status.textContent = saveNotes() ? 'Salvo neste dispositivo.' : 'Não foi possível salvar. Verifique o armazenamento do navegador.';
      }, 350);
    });
    main.querySelector('#lqe-notes-clear').addEventListener('click', () => {
      if (!window.confirm('Deseja apagar todas as anotações deste bloco?')) return;
      noteText = '';
      renderNoteWidget();
      field.value = '';
      status.textContent = saveNotes() ? 'Anotações apagadas.' : 'Não foi possível salvar.';
    });
  }

  function renderView(view) {
    activeView = view;
    if (view === 'home') homeView();
    else if (view === 'calculator') renderCalculator();
    else if (view === 'fees') renderFees();
    else if (view === 'reminder') renderReminder();
    else if (view === 'notes') renderNotes();
    else homeView();
  }

  function renderNoteWidget() {
    if (!noteText.trim() || noteHidden) {
      if (noteWidget) noteWidget.remove();
      noteWidget = null;
      return;
    }
    if (!noteWidget || !noteWidget.isConnected) {
      noteWidget = document.createElement('aside');
      noteWidget.className = 'lqe-note-widget';
      noteWidget.setAttribute('aria-label','Anotações do professor');
      document.body.appendChild(noteWidget);
    }
    noteWidget.innerHTML = '<header><strong>Minhas anotações</strong><div><button type="button" data-note-min aria-label="' + (noteMinimized ? 'Expandir' : 'Minimizar') + '">' + (noteMinimized ? '+' : '−') + '</button><button type="button" data-note-close aria-label="Fechar anotação">×</button></div></header>' +
      (noteMinimized ? '' : '<textarea aria-label="Editar anotação" maxlength="20000">' + escapeHTML(noteText) + '</textarea><small>Salvamento automático</small>');
    noteWidget.querySelector('[data-note-min]').onclick = () => { noteMinimized = !noteMinimized; renderNoteWidget(); };
    noteWidget.querySelector('[data-note-close]').onclick = () => { noteHidden = true; safeWrite(noteHiddenKey(), true); renderNoteWidget(); };
    const field = noteWidget.querySelector('textarea');
    if (field) field.oninput = () => { noteText = field.value; saveNotes(); };
  }

  function playReminderTone() {
    if (!alarmItem) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      alarmContext = alarmContext || new Audio();
      if (alarmContext.state === 'suspended') alarmContext.resume().catch(() => {});
      if (alarmContext.state !== 'running') return;
      const ctx = alarmContext, now = ctx.currentTime;
      [0,0.22,0.44].forEach((offset,index) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime([880,1174,988][index],now+offset);
        gain.gain.setValueAtTime(0.0001,now+offset);
        gain.gain.exponentialRampToValueAtTime(0.14,now+offset+0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001,now+offset+0.18);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now+offset); osc.stop(now+offset+0.2);
      });
    } catch (_) {}
  }

  function stopReminderAlarm() {
    if (alarmItem) {
      alarmItem.dismissed = true;
      alarmItem.notified = true;
      saveReminders();
    }
    alarmItem = null;
    window.clearInterval(alarmTimer);
    alarmTimer = 0;
    document.getElementById('lqe-reminder-alarm')?.remove();
    if (alarmContext) { alarmContext.close().catch(()=>{}); alarmContext = null; }
    const next = reminders.find(item => item.notified && !item.dismissed && new Date(item.at).getTime() <= Date.now());
    if (next) deliverReminder(next);
  }

  function deliverReminder(item) {
    if (alarmItem) return;
    alarmItem = item;
    document.getElementById('lqe-reminder-alarm')?.remove();
    const alert = document.createElement('div');
    alert.id = 'lqe-reminder-alarm';
    alert.setAttribute('role','alertdialog');
    alert.setAttribute('aria-label','Lembrete agendado');
    alert.innerHTML = '<section><div class="lqe-alarm-icon">♢</div><small>LEMBRETE AGENDADO</small><h2>Está na hora!</h2><p>' + escapeHTML(item.title) + '</p><span>' + escapeHTML(dateLabel(item.at)) + '</span><button type="button" id="lqe-dismiss-alarm">Fechar lembrete</button></section>';
    document.body.appendChild(alert);
    alert.querySelector('button').onclick = stopReminderAlarm;
    alert.querySelector('button').focus();
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification('Lembrete · Legado que Ensina',{body:item.title,tag:item.id,requireInteraction:true});
        notification.onclick = () => { window.focus(); notification.close(); };
      } catch (_) {}
    }
    playReminderTone();
    alarmTimer = window.setInterval(playReminderTone,1800);
  }

  function checkReminders() {
    const now = Date.now();
    let changed = false;
    reminders.forEach(item => {
      const due = new Date(item.at).getTime();
      if (!item.dismissed && !alarmItem && Number.isFinite(due) && due <= now) {
        item.notified = true;
        item.notifiedAt = new Date().toISOString();
        changed = true;
        deliverReminder(item);
      }
    });
    if (changed) saveReminders();
  }

  function addKeyboardHandling() {
    document.addEventListener('pointerdown', () => { if (alarmItem && alarmContext && alarmContext.state === 'suspended') alarmContext.resume().catch(()=>{}); }, {passive:true});
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal && modal.classList.contains('is-open')) closeTools();
    });
  }

  async function init() {
    await resolveScope();
    updateVersionFooter();
    ensureToolbar();
    checkReminders();
    checkTimer = window.setInterval(checkReminders, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
    window.addEventListener('focus', checkReminders);
    addKeyboardHandling();

    const observer = new MutationObserver(() => {
      ensureToolbar();
      updateVersionFooter();
    });
    const header = document.querySelector('.topbar');
    if (header) observer.observe(header, {childList:true,subtree:true});
    window.addEventListener('lqe-news-db-ready', async () => {
      await resolveScope();
      updateVersionFooter();
      checkReminders();
    });
    window.addEventListener('lqe:open-productivity-tools', () => openTools('home'));
  }

  const productivityStyle = document.createElement('style');
  productivityStyle.textContent = "\n/* Hierarquia das ferramentas, anotações e alarmes */\n.lqe-tools-header{display:grid!important;grid-template-columns:minmax(0,1fr) 44px!important;align-items:start!important;gap:16px!important}\n.lqe-tools-close{display:grid!important;place-items:center!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;border:1px solid #ded5eb!important;border-radius:12px!important;background:#f5f0fb!important;color:#5425a8!important;cursor:pointer!important;z-index:2!important}\n.lqe-tools-close:hover,.lqe-tools-close:focus-visible{background:#e9def8!important;outline:2px solid #7c57b4!important;outline-offset:2px!important}\n.lqe-tools-close svg{width:21px!important;height:21px!important;stroke:currentColor!important;stroke-width:2!important;fill:none!important}\n.lqe-tools-home{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important}\n.lqe-tool-card{display:grid!important;grid-template-columns:48px minmax(0,1fr)!important;align-items:center!important;gap:13px!important;min-height:94px!important}\n.lqe-note-widget{position:fixed;right:22px;bottom:22px;z-index:10030;width:min(320px,calc(100vw - 28px));border:1px solid #d8c9ee;border-radius:16px;background:#fff;box-shadow:0 12px 36px #30204b2e;overflow:hidden;color:#3e2b5c}\n.lqe-note-widget header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:#f4effb}\n.lqe-note-widget header strong{font-size:13px;color:#5425a8}\n.lqe-note-widget header div{display:flex;gap:6px}\n.lqe-note-widget button{display:grid;place-items:center;width:30px;height:30px;border:1px solid #d9cbe9;border-radius:8px;background:white;color:#5425a8;font-size:19px;cursor:pointer}\n.lqe-note-widget textarea{display:block;width:100%;min-height:100px;max-height:240px;resize:vertical;border:0;padding:13px;box-sizing:border-box;font:inherit;color:#342b40;outline:none}\n.lqe-note-widget small{display:block;padding:0 13px 10px;color:#81718e;font-size:10px}\n#lqe-reminder-alarm{position:fixed;inset:0;z-index:20000;display:grid;place-items:center;padding:18px;background:#201532a8;backdrop-filter:blur(4px)}\n#lqe-reminder-alarm section{width:min(420px,100%);padding:30px;box-sizing:border-box;border-radius:22px;background:#fff;text-align:center;box-shadow:0 24px 80px #160d2e55}\n#lqe-reminder-alarm .lqe-alarm-icon{font-size:35px;color:#7045a5}\n#lqe-reminder-alarm small{color:#77539f;font-size:10px;font-weight:800;letter-spacing:.13em}\n#lqe-reminder-alarm h2{margin:8px 0;color:#35166f;font-size:25px}\n#lqe-reminder-alarm p{margin:10px 0;font-size:17px;overflow-wrap:anywhere}\n#lqe-reminder-alarm span{display:block;color:#766b80;font-size:12px}\n#lqe-dismiss-alarm{width:100%;min-height:46px;margin-top:22px;border:0;border-radius:12px;background:#5425a8;color:white;font-weight:750;cursor:pointer}\n@media(max-width:600px){.lqe-tools-home{grid-template-columns:minmax(0,1fr)!important}.lqe-tools-header{padding:15px!important}.lqe-tools-main{padding:15px!important}.lqe-note-widget{right:14px;bottom:14px}.lqe-tool-card{min-height:74px!important}}\n";
  document.head.appendChild(productivityStyle);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
const layoutFix=document.createElement('style');layoutFix.textContent=`#workspace .lqe-topbar-utilities{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;flex:0 0 auto!important;margin:0 8px!important}#workspace .topbar-actions{display:flex!important;align-items:center!important;flex-wrap:nowrap!important}#workspace .lqe-note-widget{top:16px!important;bottom:auto!important;right:16px!important}#modal-root{position:relative;z-index:15000!important}#platform-announcement-host{position:relative;z-index:1!important}#platform-announcement-host .lqe-announcement-close{margin-left:auto;flex:0 0 34px;width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:inherit;font-size:23px;cursor:pointer}#platform-announcement-host .lqe-announcement-close:hover{background:#0001}@media(max-width:650px){#workspace .lqe-note-widget{top:10px!important;right:10px!important}#workspace .lqe-topbar-utilities{gap:4px!important;margin:0 3px!important}#workspace .lqe-topbar-utilities .lqe-utility-button{width:32px!important;height:32px!important}}`;document.head.appendChild(layoutFix);
