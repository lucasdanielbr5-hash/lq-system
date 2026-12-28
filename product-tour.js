/* Legado que Ensina — onboarding guiado interativo */
(() => {
  'use strict';

  const VERSION = 'v2';
  const STORAGE_PREFIX = 'lqe:product-tour:' + VERSION + ':';
  const DESKTOP_BREAKPOINT = 991;
  const sleep = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const allSteps = [
    {
      page: 'dashboard',
      title: 'Visão clínica',
      description: 'Aqui fica o panorama do seu espaço: próximos atendimentos, indicadores e informações importantes para organizar sua rotina.',
      selectors: ['.dashboard-welcome', '.dashboard-layout', '.page-heading', '#page-content h1'],
      fallback: 'dashboard'
    },
    {
      page: 'students',
      title: 'Alunos e prontuários',
      description: 'Cadastre seus alunos e mantenha reunidos os dados, histórico, registros e evolução de cada acompanhamento.',
      selectors: ['.page-heading', '.student-page-heading', '.student-table', '.empty-state', '#page-content h1'],
      fallback: 'students'
    },
    {
      page: 'waitlist',
      title: 'Fila de espera',
      description: 'Organize contatos interessados, acompanhe quem aguarda uma vaga e mantenha as informações de cada família acessíveis.',
      selectors: ['.page-heading', '.waitlist-intro', '.waitlist-table', '.empty-state', '#page-content h1'],
      fallback: 'waitlist'
    },
    {
      page: 'agenda',
      title: 'Agenda e atendimentos',
      description: 'Planeje os horários, acompanhe os compromissos e registre os atendimentos realizados com seus alunos.',
      selectors: ['.agenda-toolbar-refined', '.page-heading', '.agenda-layout-refined', '.empty-state', '#page-content h1'],
      fallback: 'agenda'
    },
    {
      page: 'evaluations',
      title: 'Avaliações e intervenções',
      description: 'Conheça os instrumentos de sondagem, os recursos pedagógicos disponíveis e o histórico das aplicações realizadas com cada aluno.',
      selectors: ['.page-heading', '.evaluation-model-promo', '.evaluation-model-grid', '.empty-state', '#page-content h1'],
      fallback: 'evaluations'
    },
    {
      page: 'interventions',
      title: 'Intervenções pedagógicas',
      description: 'Organize propostas de intervenção, consulte os recursos disponíveis e acompanhe o planejamento das próximas ações.',
      selectors: ['.page-heading', '.intervention-grid', '.intervention-card', '.empty-state', '#page-content h1'],
      fallback: 'interventions'
    },
    {
      page: 'recommended',
      title: 'Recomendados',
      description: 'Explore a curadoria de ferramentas externas de apoio. Cada recomendação reúne o objetivo do recurso e o acesso à plataforma oficial.',
      selectors: ['.recommended-intro', '.recommended-grid', '.recommended-card', '#page-content h1'],
      fallback: 'recommended'
    },
    {
      page: 'finance',
      title: 'Financeiro',
      description: 'Acompanhe receitas, despesas, pagamentos e relatórios em uma área própria para a gestão financeira do seu trabalho.',
      selectors: ['.finance-page-heading', '.finance-reference-heading', '.finance-experience h1', '.finance-experience h2', '.finance-experience'],
      fallback: 'finance'
    },
    {
      page: 'documents',
      title: 'Modelos e documentos',
      description: 'Encontre modelos para preparar documentos profissionais e manter os registros do acompanhamento organizados.',
      selectors: ['.page-heading', '.document-template-grid', '.document-template-card', '.empty-state', '#page-content h1'],
      fallback: 'documents'
    },
    {
      page: 'profile',
      title: 'Perfil do professor',
      description: 'Revise seus dados profissionais, informações para documentos e a chave Pix. Nesta tela também fica o botão para rever o tutorial sempre que precisar.',
      selectors: ['.profile-identity', '.profile-side-column', '.lqe-tour-profile-restart', '.profile-page-grid', '#page-content h1'],
      fallback: 'profile'
    },
    {
      page: 'admin',
      title: 'Administração da plataforma',
      description: 'Área exclusiva de administradores: gerencie professores e permissões, publique comunicados exibidos no sistema e consulte o relatório de segurança e acessos.',
      selectors: ['.lqe-admin-tabs', '.master-kpi-grid', '.master-teacher-grid', '.master-access-audit', '#page-content h1'],
      fallback: 'admin'
    }
  ];
  let steps = allSteps;

  let root = null;
  let card = null;
  let ring = null;
  let panes = [];
  let currentIndex = 0;
  let currentTarget = null;
  let running = false;
  let startPromise = null;
  let resizeFrame = 0;
  let storageKey = '';
  let autoStartTimer = null;
  let authAttachTimer = null;
  let authSubscription = null;
  let transitioning = false;

  const assistantArt = '<svg viewBox="0 0 48 48" role="img" aria-label="Assistente virtual" xmlns="http://www.w3.org/2000/svg"><path d="M24 4a3 3 0 0 1 3 3v3h-6V7a3 3 0 0 1 3-3Z" fill="#8b70b7"/><path d="M14 12h20a7 7 0 0 1 7 7v13a7 7 0 0 1-7 7H14a7 7 0 0 1-7-7V19a7 7 0 0 1 7-7Z" fill="#eee8f6" stroke="#62458a" stroke-width="2"/><path d="M17 23a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm14 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" fill="#62458a"/><path d="M18 33q6 5 12 0" fill="none" stroke="#62458a" stroke-width="2" stroke-linecap="round"/><path d="M3 23h4m34 0h4" stroke="#8b70b7" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="7" r="1.5" fill="#fff"/></svg>';

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key) || ''; } catch (_) { return ''; }
  }

  function safeStorageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (_) {}
  }

  async function currentUserKey() {
    const client = window.lqeNewsDb;
    if (client && client.auth) {
      try {
        if (typeof client.auth.getSession === 'function') {
          const result = await client.auth.getSession();
          const id = result && result.data && result.data.session && result.data.session.user && result.data.session.user.id;
          if (id) return String(id);
        }
      } catch (_) {}
      try {
        if (typeof client.auth.getUser === 'function') {
          const result = await client.auth.getUser();
          const id = result && result.data && result.data.user && result.data.user.id;
          if (id) return String(id);
        }
      } catch (_) {}
    }
    const email = document.querySelector('[data-user-email]')?.getAttribute('data-user-email') ||
      document.querySelector('.profile-email')?.textContent || '';
    const normalized = String(email).trim().toLowerCase();
    return normalized ? 'email:' + normalized : '';
  }

  function isWorkspaceReady() {
    const workspace = document.getElementById('workspace');
    const page = document.getElementById('page-content');
    return !!(workspace && page && !workspace.classList.contains('is-hidden') &&
      workspace.getBoundingClientRect().width > 0 && page.childElementCount > 0);
  }

  function makeButton(label, className, action, ariaLabel) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.dataset.tourAction = action;
    if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
    return button;
  }

  function addRestartButton() {
    const page = document.getElementById('page-content');
    const profileActive = !!document.querySelector('#sidebar .nav-item.is-active[data-page="profile"]');
    if (!page || !profileActive) return;

    let button = page.querySelector('#lqe-tour-restart');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'lqe-tour-restart';
      button.className = 'lqe-tour-restart lqe-tour-profile-restart';
      button.setAttribute('aria-label', 'Ver tutorial do sistema');
      button.setAttribute('title', 'Ver tutorial do sistema');
      button.innerHTML = '<span aria-hidden="true">▶</span><span>Ver tutorial do sistema</span>';
      button.addEventListener('click', () => startTour(true));
    }

    const accountPanel = Array.from(page.querySelectorAll('.profile-side-column .panel,.profile-side-column section,.panel,section'))
      .filter(element => /conta e acesso/i.test(String(element.innerText || element.textContent || '')))
      .sort((a,b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];

    const resetControl = Array.from((accountPanel || page).querySelectorAll('button,a,[role="button"]')).find(control =>
      /redefinir senha por e-mail|redefinir senha|enviar link.*senha/i.test(String(control.innerText || control.textContent || ''))
    );

    if (resetControl) {
      if (button.parentElement !== resetControl.parentElement || button.previousElementSibling !== resetControl) {
        resetControl.insertAdjacentElement('afterend',button);
      }
    } else {
      const host = accountPanel || page.querySelector('.profile-side-column') || page;
      if (button.parentElement !== host) host.appendChild(button);
    }
  }

  function createTourUI() {  function createTourUI() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'lqe-product-tour';
    root.className = 'lqe-product-tour';
    root.setAttribute('aria-hidden', 'true');

    ['top', 'right', 'bottom', 'left'].forEach(side => {
      const pane = document.createElement('div');
      pane.className = 'lqe-tour-pane lqe-tour-pane-' + side;
      pane.setAttribute('aria-hidden', 'true');
      root.appendChild(pane);
      panes.push(pane);
    });

    ring = document.createElement('div');
    ring.className = 'lqe-tour-spotlight';
    ring.setAttribute('aria-hidden', 'true');
    root.appendChild(ring);

    card = document.createElement('section');
    card.className = 'lqe-tour-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'lqe-tour-title');
    card.setAttribute('aria-describedby', 'lqe-tour-description');
    card.innerHTML =
      '<div class="lqe-tour-card-top">' +
        '<div class="lqe-tour-assistant">' + assistantArt + '</div>' +
        '<div class="lqe-tour-heading"><span class="lqe-tour-eyebrow">GUIA DO SISTEMA</span><span class="lqe-tour-counter" id="lqe-tour-counter"></span></div>' +
        '<button type="button" class="lqe-tour-close" data-tour-action="skip" aria-label="Pular tutorial" title="Pular tutorial">×</button>' +
      '</div>' +
      '<div class="lqe-tour-progress" aria-hidden="true"><span id="lqe-tour-progress-bar"></span></div>' +
      '<h2 id="lqe-tour-title"></h2>' +
      '<p id="lqe-tour-description"></p>' +
      '<div class="lqe-tour-footer">' +
        '<button type="button" class="lqe-tour-skip" data-tour-action="skip">Pular tutorial</button>' +
        '<div class="lqe-tour-navigation">' +
          '<button type="button" class="lqe-tour-back" data-tour-action="back" aria-label="Voltar etapa">← Voltar</button>' +
          '<button type="button" class="lqe-tour-next" data-tour-action="next">Próximo <span aria-hidden="true">→</span></button>' +
        '</div>' +
      '</div>';
    root.appendChild(card);
    document.body.appendChild(root);

    root.addEventListener('click', event => {
      const button = event.target.closest('[data-tour-action]');
      if (!button) return;
      const action = button.dataset.tourAction;
      if (action === 'skip') finishTour('skipped');
      if (action === 'back') showStep(currentIndex - 1);
      if (action === 'next') {
        if (currentIndex >= steps.length - 1) finishTour('completed');
        else showStep(currentIndex + 1);
      }
    });

    document.addEventListener('keydown', handleKeyboard, true);
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', handleResize, { passive: true });
  }

  function handleKeyboard(event) {
    if (!running) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      finishTour('skipped');
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (currentIndex < steps.length - 1) showStep(currentIndex + 1);
      else finishTour('completed');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (currentIndex > 0) showStep(currentIndex - 1);
    } else if (event.key === 'Tab' && card) {
      const focusables = Array.from(card.querySelectorAll('button:not(:disabled),[href],input:not(:disabled),[tabindex]:not([tabindex="-1"])'))
        .filter(el => el.getClientRects().length);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleResize() {
    if (!running || !currentTarget) return;
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      positionTour(currentTarget);
    });
  }

  function isVisible(element) {
    if (!element || !element.isConnected) return false;
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
  }

  function enhanceEmptyStates(container) {
    if (!container) return;
    container.querySelectorAll('.empty-state').forEach(empty => {
      if (!empty.querySelector('.empty-icon,.lqe-empty-art')) {
        const art = document.createElement('span');
        art.className = 'empty-icon lqe-empty-art';
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><path d="M12 11v6m-3-3h6"/></svg>';
        empty.prepend(art);
      }
      const currentText = String(empty.textContent || '').toLocaleLowerCase('pt-BR');
      if (/nenhum resultado|sem resultados|não encontramos|nao encontramos|não localizado|nao localizado|busca|filtro/.test(currentText)) return;
      if (!empty.querySelector('h3')) {
        const heading = document.createElement('h3');
        heading.className = 'lqe-empty-heading';
        heading.textContent = 'Vamos começar por aqui';
        empty.appendChild(heading);
      }
      if (!empty.querySelector('p')) {
        const message = document.createElement('p');
        message.className = 'lqe-empty-message';
        message.textContent = 'Ainda não há registros nesta área. O primeiro cadastro aparecerá aqui para facilitar seu acompanhamento.';
        empty.appendChild(message);
      }
      if (empty.querySelector('button,a,[role="button"]')) return;
      const action = Array.from(container.querySelectorAll('button.button-primary,.button-primary,button[data-action]'))
        .find(button => {
          if (empty.contains(button) || !isVisible(button) || button.disabled) return false;
          const label = String(button.innerText || button.textContent || '').replace(/\s+/g, ' ').trim();
          return /^(\+\s*)?(novo|nova|adicionar|cadastrar|criar|agendar|registrar|incluir|começar|iniciar)\b/i.test(label);
        });
      if (!action) return;
      const label = String(action.innerText || action.textContent || '').replace(/\s+/g, ' ').trim();
      const shortcut = document.createElement('button');
      shortcut.type = 'button';
      shortcut.className = 'button button-primary lqe-empty-cta';
      shortcut.textContent = label.length > 44 ? 'Começar agora' : label;
      shortcut.setAttribute('aria-label', label || 'Começar primeiro cadastro');
      shortcut.addEventListener('click', () => action.click());
      empty.appendChild(shortcut);
    });
  }

  async function ensureMenuReady(page) {
    const sidebar = document.getElementById('sidebar');
    const button = sidebar && sidebar.querySelector('.nav-item[data-page="' + page + '"]');
    if (!button) return null;

    if (window.innerWidth <= DESKTOP_BREAKPOINT && sidebar && !sidebar.classList.contains('is-open')) {
      const menuToggle = document.getElementById('mobile-menu');
      if (menuToggle) {
        menuToggle.click();
        await sleep(reducedMotion() ? 60 : 240);
      }
    }

    const dropdown = button.closest('details');
    if (dropdown) dropdown.open = true;
    return button;
  }

  async function waitFor(predicate, timeout) {
    const limit = Date.now() + (timeout || 2600);
    while (Date.now() < limit) {
      try { if (predicate()) return true; } catch (_) {}
      await sleep(80);
    }
    return false;
  }

  function findTarget(step, navButton) {
    const page = document.getElementById('page-content');
    const selectors = step.selectors || [];
    for (const selector of selectors) {
      const elements = page ? page.querySelectorAll(selector) : [];
      for (const element of elements) {
        if (isVisible(element)) return element;
      }
    }
    const pageTitle = document.getElementById('page-title');
    if (pageTitle && isVisible(pageTitle)) return pageTitle;
    if (navButton && isVisible(navButton)) return navButton;
    if (page && isVisible(page)) return page;
    return document.getElementById('page-title');
  }

  async function navigateToStep(step) {
    const navButton = await ensureMenuReady(step.page);
    if (!navButton) return { target: document.getElementById('page-title') || document.getElementById('page-content'), navButton: null };

    const active = document.querySelector('#sidebar .nav-item.is-active[data-page]');
    let renderedNewPage = true;
    if (!active || active.dataset.page !== step.page) {
      const content = document.getElementById('page-content');
      const oldFirstChild = content && content.firstElementChild;
      const oldTitle = document.getElementById('page-title')?.textContent?.trim() || '';
      navButton.click();

      await waitFor(() => {
        const selected = document.querySelector('#sidebar .nav-item.is-active[data-page]');
        return selected && selected.dataset.page === step.page;
      }, 2800);

      renderedNewPage = await waitFor(() => {
        const title = document.getElementById('page-title')?.textContent?.trim() || '';
        const firstChild = content && content.firstElementChild;
        return (title && title !== oldTitle) || (firstChild && firstChild !== oldFirstChild);
      }, 3600);

      if (!renderedNewPage) await sleep(reducedMotion() ? 80 : 520);
    } else {
      const content = document.getElementById('page-content');
      if (content) await waitFor(() => !!content.firstElementChild, 1600);
    }

    const pageTitle = document.getElementById('page-title');
    let target = renderedNewPage ? findTarget(step, navButton) : pageTitle;
    if (!isVisible(target) && navButton) target = navButton;
    return { target: target || pageTitle || document.getElementById('page-content'), navButton };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(value, Math.max(min, max)));
  }

  function setPane(pane, left, top, width, height) {
    pane.style.left = Math.round(left) + 'px';
    pane.style.top = Math.round(top) + 'px';
    pane.style.width = Math.max(0, Math.round(width)) + 'px';
    pane.style.height = Math.max(0, Math.round(height)) + 'px';
  }

  function positionTour(target) {
    if (!running || !target || !root) return;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const rect = target.getBoundingClientRect();
    const pad = 9;
    const left = clamp(rect.left - pad, 0, viewportWidth);
    const top = clamp(rect.top - pad, 0, viewportHeight);
    const right = clamp(rect.right + pad, 0, viewportWidth);
    const bottom = clamp(rect.bottom + pad, 0, viewportHeight);

    setPane(panes[0], 0, 0, viewportWidth, top);
    setPane(panes[1], right, top, viewportWidth - right, Math.max(0, bottom - top));
    setPane(panes[2], 0, bottom, viewportWidth, viewportHeight - bottom);
    setPane(panes[3], 0, top, left, Math.max(0, bottom - top));

    ring.style.left = left + 'px';
    ring.style.top = top + 'px';
    ring.style.width = Math.max(0, right - left) + 'px';
    ring.style.height = Math.max(0, bottom - top) + 'px';

    card.style.visibility = 'hidden';
    card.style.left = '12px';
    card.style.top = '12px';
    const cardWidth = card.offsetWidth || Math.min(360, viewportWidth - 24);
    const cardHeight = card.offsetHeight || 300;
    const gap = 16;
    const candidates = [
      { side: 'right', x: rect.right + gap, y: rect.top - 4, available: viewportWidth - rect.right - gap },
      { side: 'left', x: rect.left - cardWidth - gap, y: rect.top - 4, available: rect.left - gap },
      { side: 'bottom', x: rect.left, y: rect.bottom + gap, available: viewportHeight - rect.bottom - gap },
      { side: 'top', x: rect.left, y: rect.top - cardHeight - gap, available: rect.top - gap }
    ];
    const fit = candidates.filter(item => {
      if (item.side === 'right' || item.side === 'left') return item.available >= cardWidth && viewportHeight >= cardHeight + 24;
      return item.available >= cardHeight && viewportWidth >= cardWidth + 24;
    });
    let chosen;
    if (fit.length) {
      chosen = fit.sort((a, b) => {
        const preferred = ['right', 'bottom', 'left', 'top'];
        return preferred.indexOf(a.side) - preferred.indexOf(b.side);
      })[0];
    } else {
      const bottomRoom = viewportHeight - rect.bottom - gap;
      const topRoom = rect.top - gap;
      chosen = bottomRoom >= topRoom
        ? { side: 'bottom', x: rect.left, y: rect.bottom + gap }
        : { side: 'top', x: rect.left, y: rect.top - cardHeight - gap };
    }
    const x = clamp(chosen.x, 12, viewportWidth - cardWidth - 12);
    const y = clamp(chosen.y, 12, viewportHeight - cardHeight - 12);
    card.dataset.placement = chosen.side;
    card.style.left = Math.round(x) + 'px';
    card.style.top = Math.round(y) + 'px';
    card.style.visibility = 'visible';
  }

  async function showStep(index) {
    if (!running || transitioning || index < 0 || index >= steps.length) return;
    transitioning = true;
    const backButton = card && card.querySelector('[data-tour-action="back"]');
    const nextButton = card && card.querySelector('[data-tour-action="next"]');
    if (backButton) backButton.disabled = true;
    if (nextButton) nextButton.disabled = true;
    try {
      currentIndex = index;
      const step = steps[index];
      const { target } = await navigateToStep(step);
      if (!running) return;
      currentTarget = target || document.getElementById('page-title') || document.getElementById('page-content') || document.body;

      currentTarget.scrollIntoView({
        behavior: reducedMotion() ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest'
      });
      await sleep(reducedMotion() ? 50 : 420);
      if (!running) return;

      const title = card.querySelector('#lqe-tour-title');
      const description = card.querySelector('#lqe-tour-description');
      const counter = card.querySelector('#lqe-tour-counter');
      const progress = card.querySelector('#lqe-tour-progress-bar');
      title.textContent = step.title;
      description.textContent = step.description;
      counter.textContent = 'Passo ' + (index + 1) + ' de ' + steps.length;
      progress.style.width = ((index + 1) / steps.length * 100) + '%';

      const back = card.querySelector('[data-tour-action="back"]');
      const next = card.querySelector('[data-tour-action="next"]');
      back.disabled = index === 0;
      next.innerHTML = index === steps.length - 1
        ? 'Concluir <span aria-hidden="true">✓</span>'
        : 'Próximo <span aria-hidden="true">→</span>';

      positionTour(currentTarget);
      next.focus({ preventScroll: true });
    } catch (error) {
      console.warn('[Legado] Não foi possível posicionar a etapa do tutorial.', error);
      if (running) positionTour(currentTarget || document.getElementById('page-title'));
    } finally {
      transitioning = false;
      if (running && card) {
        const back = card.querySelector('[data-tour-action="back"]');
        const next = card.querySelector('[data-tour-action="next"]');
        if (back) back.disabled = currentIndex === 0;
        if (next) next.disabled = false;
      }
    }
  }

  async function hasAdminAccess() {
    const menu = document.getElementById('master-nav');
    if (menu && !menu.classList.contains('is-hidden')) return true;
    const client = window.lqeNewsDb;
    if (!client || typeof client.rpc !== 'function') return false;
    try {
      const result = await client.rpc('is_master_account');
      return !result.error && result.data === true;
    } catch (_) {
      return false;
    }
  }

  async function startTour(manual) {
    if (startPromise) return startPromise;
    startPromise = (async () => {
      const userId = await currentUserKey();
      if (!userId && !manual) return;
      const adminAllowed = await hasAdminAccess();
      steps = adminAllowed ? allSteps.slice() : allSteps.filter(step => step.page !== 'admin');
      storageKey = userId ? STORAGE_PREFIX + userId : '';
      createTourUI();
      currentIndex = 0;
      running = true;
      root.setAttribute('aria-hidden', 'false');
      root.classList.add('is-active');
      await showStep(0);
    })();
    try { await startPromise; } finally { startPromise = null; }
  }

  function finishTour(status) {
    if (!running) return;
    running = false;
    if (storageKey) safeStorageSet(storageKey, status);
    root.classList.remove('is-active');
    root.setAttribute('aria-hidden', 'true');
    currentTarget = null;
    const restart = document.getElementById('lqe-tour-restart');
    if (restart) restart.focus({ preventScroll: true });
  }

  async function autoStartOnceReady() {
    if (autoStartTimer) return;
    let attempts = 0;
    autoStartTimer = window.setInterval(async () => {
      attempts += 1;
      if (!isWorkspaceReady()) {
        if (attempts >= 900) {
          window.clearInterval(autoStartTimer);
          autoStartTimer = null;
        }
        return;
      }
      addRestartButton();
      const userId = await currentUserKey();
      if (!userId) {
        if (attempts >= 900) {
          window.clearInterval(autoStartTimer);
          autoStartTimer = null;
        }
        return;
      }
      storageKey = STORAGE_PREFIX + userId;
      window.clearInterval(autoStartTimer);
      autoStartTimer = null;
      if (!safeStorageGet(storageKey)) {
        await sleep(650);
        if (isWorkspaceReady()) startTour(false);
      }
    }, 1000);
  }

  function connectAuthObserver() {
    if (authSubscription || authAttachTimer) return;
    let attempts = 0;
    authAttachTimer = window.setInterval(() => {
      attempts += 1;
      const auth = window.lqeNewsDb && window.lqeNewsDb.auth;
      if (auth && typeof auth.onAuthStateChange === 'function') {
        try {
          const result = auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session && session.user && session.user.id) {
              storageKey = STORAGE_PREFIX + session.user.id;
              addRestartButton();
              if (!safeStorageGet(storageKey) && isWorkspaceReady()) startTour(false);
              autoStartOnceReady();
            }
            if (event === 'SIGNED_OUT' && running) finishTour('skipped');
          });
          authSubscription = result && result.data && result.data.subscription ? result.data.subscription : result;
        } catch (error) {
          console.warn('[Legado] Não foi possível observar a sessão do tutorial.', error);
        }
        window.clearInterval(authAttachTimer);
        authAttachTimer = null;
      } else if (attempts >= 120) {
        window.clearInterval(authAttachTimer);
        authAttachTimer = null;
      }
    }, 500);
  }

  function install() {
    addRestartButton();
    autoStartOnceReady();
    connectAuthObserver();
    const workspace = document.getElementById('workspace');
    if (workspace) {
      new MutationObserver(() => {
        if (!workspace.classList.contains('is-hidden')) {
          addRestartButton();
          autoStartOnceReady();
        }
      }).observe(workspace, { attributes: true, attributeFilter: ['class'] });
    }
    const pageContent = document.getElementById('page-content');
    if (pageContent) {
      enhanceEmptyStates(pageContent);
      new MutationObserver(() => {
        enhanceEmptyStates(pageContent);
        addRestartButton();
      }).observe(pageContent, { childList: true, subtree: true });
    }
    window.addEventListener('lqe-news-db-ready', () => {
      addRestartButton();
      connectAuthObserver();
      autoStartOnceReady();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
