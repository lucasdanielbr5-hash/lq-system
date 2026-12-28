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
    if (typeof noteText !== 'string') noteText = '';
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
    viewShell('Bloco de notas','Anote ideias e lembretes rápidos. O conteúdo é salvo automaticamente neste dispositivo.',
      '<div class="lqe-tool-field"><label for="lqe-notes-text">Suas anotações</label><textarea id="lqe-notes-text" maxlength="20000" placeholder="Escreva aqui...">' + escapeHTML(noteText) + '</textarea></div>' +
      '<p class="lqe-tool-note-status" id="lqe-notes-status" aria-live="polite">Salvo neste dispositivo.</p>' +
      '<div class="lqe-tool-actions"><button type="button" class="lqe-tool-secondary" id="lqe-notes-clear">Limpar anotações</button></div>');
    const field = main.querySelector('#lqe-notes-text');
    const status = main.querySelector('#lqe-notes-status');
    let saveTimer = 0;
    field.addEventListener('input', () => {
      noteText = field.value;
      status.textContent = 'Salvando...';
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        status.textContent = saveNotes() ? 'Salvo neste dispositivo.' : 'Não foi possível salvar. Verifique o armazenamento do navegador.';
      }, 350);
    });
    main.querySelector('#lqe-notes-clear').addEventListener('click', () => {
      if (!window.confirm('Deseja apagar todas as anotações deste bloco?')) return;
      noteText = '';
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

  function playReminderTone() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const ctx = new Audio();
      const now = ctx.currentTime;
      [0,0.22,0.44].forEach((offset,index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime([880,1174,988][index], now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.14, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(now + offset);
        oscillator.stop(now + offset + 0.2);
      });
      window.setTimeout(() => ctx.close().catch(() => {}), 1200);
    } catch (_) {}
  }

  function deliverReminder(item) {
    const message = item.title;
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification('Lembrete · Legado que Ensina', {body:message,tag:item.id,requireInteraction:true});
        notification.onclick = () => { window.focus(); notification.close(); openTools('reminder'); };
      } catch (_) { toast('Lembrete',message); }
    } else {
      toast('Lembrete · ' + dateLabel(item.at), message);
    }
    playReminderTone();
  }

  function checkReminders() {
    const now = Date.now();
    let changed = false;
    reminders.forEach(item => {
      const due = new Date(item.at).getTime();
      if (!item.notified && Number.isFinite(due) && due <= now) {
        item.notified = true;
        item.notifiedAt = new Date().toISOString();
        changed = true;
        deliverReminder(item);
      }
    });
    if (changed) saveReminders();
  }

  function addKeyboardHandling() {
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
    const authClient = window.lqeNewsDb && window.lqeNewsDb.auth;
    if (authClient && typeof authClient.onAuthStateChange === 'function') {
      authClient.onAuthStateChange(async event => {
        if (event === 'SIGNED_IN') {
          await resolveScope();
          checkReminders();
        } else if (event === 'SIGNED_OUT') {
          scope = 'browser';
          reminders = [];
          noteText = '';
        }
      });
    }
    window.addEventListener('lqe-news-db-ready', async () => {
      await resolveScope();
      updateVersionFooter();
      checkReminders();
    });
    window.addEventListener('lqe:open-productivity-tools', () => openTools('home'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();