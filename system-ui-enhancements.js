/* Legado que Ensina — acabamento transversal de UI/UX */
(() => {
  'use strict';
  if (window.__lqeSystemPolish) return;
  window.__lqeSystemPolish = true;

  const pageRoot = () => document.getElementById('page-content');
  const activePage = () => document.querySelector('#sidebar .nav-item.is-active[data-page]')?.dataset.page || 'dashboard';
  const textOf = element => String(element?.innerText || element?.textContent || '').replace(/\s+/g, ' ').trim();
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char]));
  const isVisible = element => {
    if (!element || !element.isConnected) return false;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
  };

  let scheduled = false;
  let running = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      apply();
    });
  };

  function enhanceNotificationNotice(root) {
    const candidates = [
      ...document.querySelectorAll('.browser-notification-banner,.notification-permission-banner,.notification-banner,[data-notification-prompt],.lqe-notification-prompt')
    ];
    const textCandidates = Array.from(root.querySelectorAll('section,aside,.panel,.alert,.notice,.banner,[role="status"]'))
      .filter(el => /notifica[cç][oõ]es do navegador|ativar notifica[cç][oõ]es|permitir notifica[cç][oõ]es/i.test(textOf(el)));
    for (const notice of [...candidates, ...textCandidates]) {
      if (notice.dataset.lqeNoticeReady === 'true') continue;
      if (!/notifica[cç][oõ]es|navegador/i.test(textOf(notice))) continue;
      notice.dataset.lqeNoticeReady = 'true';
      notice.classList.add('lqe-browser-notice');
      if (!notice.querySelector('.lqe-browser-notice-close')) {
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'lqe-browser-notice-close';
        close.setAttribute('aria-label', 'Dispensar aviso');
        close.textContent = '×';
        close.addEventListener('click', () => notice.remove());
        notice.appendChild(close);
      }
    }
  }

  function normalizeCsvControls(root) {
    const exportButtons = Array.from(root.querySelectorAll('button,a,[role="button"]')).filter(button => {
      const label = textOf(button);
      return /exportar[^a-z]*.*csv|exportar registros.*csv|baixar[^a-z]*.*csv|csv.*export/i.test(label);
    });
    const searches = Array.from(root.querySelectorAll('input[type="search"],input[placeholder*="Buscar" i],input[placeholder*="Pesquisar" i],input[aria-label*="Buscar" i],input[aria-label*="Pesquisar" i]'));
    exportButtons.forEach(button => {
      if (!button.dataset.lqeCsvLabelled) {
        const icon = button.querySelector('svg,i,[data-lucide]');
        const label = document.createElement('span');
        label.textContent = 'Exportar CSV';
        button.replaceChildren();
        if (icon) button.appendChild(icon);
        button.appendChild(label);
        button.dataset.lqeCsvLabelled = 'true';
        button.setAttribute('aria-label', 'Exportar CSV');
        button.title = 'Exportar CSV';
      }
      const search = searches.find(input => {
        const sameTable = input.closest('.panel,.table-card,.list-section,.finance-reference-ledger');
        const buttonTable = button.closest('.panel,.table-card,.list-section,.finance-reference-ledger');
        return !sameTable || !buttonTable || sameTable === buttonTable;
      }) || searches[0];
      if (!search) continue;
      let toolbar = search.closest('.table-toolbar,.list-toolbar,.table-controls,.toolbar,.filters-row,.search-toolbar,.table-actions,.finance-reference-toolbar,.finance-movements-toolbar');
      if (!toolbar) {
        const wrapper = search.closest('.search-box,.search-field,.search-input-wrap') || search.parentElement;
        toolbar = wrapper?.parentElement || wrapper;
      }
      if (!toolbar) continue;
      toolbar.classList.add('lqe-list-toolbar');
      const searchWrap = search.closest('.search-box,.search-field,.search-input-wrap') || search.parentElement;
      if (searchWrap) searchWrap.classList.add('lqe-list-search');
      if (button.parentElement !== toolbar) toolbar.appendChild(button);
      button.classList.add('lqe-csv-export');
    });
  }

  function decoratePagination(root) {
    root.querySelectorAll('.pagination,.table-pagination,[class*="pagination"],[aria-label*="Paginação"]').forEach(pagination => {
      pagination.classList.add('lqe-pagination');
    });
  }

  function decorateMasterControls(root) {
    if (activePage() !== 'admin') return;
    root.querySelectorAll('button,a,[role="button"]').forEach(control => {
      const label = textOf(control).toLocaleLowerCase('pt-BR');
      if (/^(atualizar lista|atualizar|atualizar relatório)$/.test(label)) {
        control.classList.add('button','button-secondary','lqe-admin-refresh');
      }
    });
    const audit = root.querySelector('.master-access-audit');
    if (audit) {
      audit.querySelectorAll('tbody tr').forEach(row => {
        const cells = Array.from(row.cells || []);
        cells.forEach(cell => {
          const value = textOf(cell).toLocaleLowerCase('pt-BR');
          if (!/^(encerrada|saída não registrada|saida nao registrada)$/.test(value)) return;
          if (cell.querySelector('.lqe-status-pill')) return;
          const badge = document.createElement('span');
          badge.className = 'lqe-status-pill ' + (/encerrada/.test(value) ? 'is-success' : 'is-warning');
          badge.textContent = textOf(cell);
          cell.replaceChildren(badge);
        });
      });
    }
  }

  function decorateStudentAvatarCells(root) {
    if (!['evaluations','interventions','bncc'].includes(activePage())) return;
    if (typeof window.lqeStudentAvatarSource !== 'function') return;
    root.querySelectorAll('table').forEach(table => {
      const headers = Array.from(table.querySelectorAll('thead th'));
      const studentIndex = headers.findIndex(th => /^(aluno|alunos|estudante|estudantes)$/i.test(textOf(th)));
      if (studentIndex < 0) return;
      table.querySelectorAll('tbody tr').forEach(row => {
        const cell = row.cells?.[studentIndex];
        if (!cell || cell.querySelector('.student-table-avatar,.avatar-student,.student-ident,img,svg')) return;
        const name = textOf(cell);
        if (!name || name.length < 3) return;
        const source = window.lqeStudentAvatarSource({name,gender:''});
        if (!source) return;
        const avatar = document.createElement('span');
        avatar.className = 'student-table-avatar lqe-evaluation-avatar';
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.src = source;
        image.addEventListener('error', () => avatar.remove(), {once:true});
        avatar.appendChild(image);
        cell.prepend(avatar);
        cell.classList.add('lqe-student-cell');
      });
    });
  }

  function removeDuplicateAppointmentInitials(root) {
    const cards = root.querySelectorAll(
      '.appointment-item,.appointment-card,.attendance-item,.finance-session-card,.schedule-item,' +
      '.agenda-slot.agenda-appointment-card,.agenda-upcoming-card,.agenda-upcoming-item,.attendance-student-banner,[data-student-card]'
    );
    cards.forEach(card => {
      const canonical = card.querySelector('.student-photo-avatar.lqe-avatar-has-illustration,.student-photo-avatar.lqe-avatar-has-photo,.student-photo-avatar svg,.student-photo-avatar img');
      if (!canonical) return;
      const nameNode = card.querySelector(
        '.appointment-student-row strong,.agenda-student-name > strong,.agenda-slot-student > strong,' +
        '.agenda-upcoming-identity > strong,.compact-student-block strong,.finance-session-name-row strong,' +
        '.appointment-student,.student-name,[data-student-name],strong,b'
      );
      const name = textOf(nameNode);
      const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(part => part[0] || '').join('').toUpperCase();
      card.querySelectorAll(
        '.student-photo-initials,.avatar-initial,.student-initials,.student-avatar-initial,' +
        '.appointment-avatar-initial,.finance-session-initials,.student-monogram,.avatar-initials,' +
        '.avatar,.student-avatar,.avatar-student,.appointment-avatar,.initial-avatar'
      ).forEach(item => {
        if (item === canonical || item.contains(canonical) || canonical.contains(item)) return;
        if (item.querySelector('img,svg,video,canvas') || item.matches('button,[role="button"]')) return;
        const label = textOf(item).toUpperCase().replace(/[^A-Z]/g,'');
        if (!label || label.length > 2) return;
        if (label === initials || label === initials.slice(0,1) || /^[A-Z]{1,2}$/.test(label)) item.remove();
      });
    });
  }

  function refineRecommendedCards(root) {  function refineRecommendedCards(root) {
    if (activePage() !== 'recommended') return;
    root.querySelectorAll('.recommended-card').forEach(card => {
      card.classList.add('lqe-equal-height-card');
      const title = card.querySelector('h2,h3');
      const logo = card.querySelector(
        '.recommended-card-icon img,.recommended-logo img,.recommended-card-logo img,' +
        '.recommended-card-icon svg,.recommended-logo svg,.recommended-card-logo svg,img[alt]'
      );
      const logoWrap = logo?.closest('.recommended-card-icon,.recommended-logo,.recommended-card-logo') || logo?.parentElement;
      if (logoWrap) logoWrap.classList.add('lqe-recommended-logo');

      // As caixas de siglas (AS, PB, W, C, LA, AR...) não são logotipos.
      Array.from(card.querySelectorAll('span,small,div,b,strong')).forEach(item => {
        if (item === title || item.contains(title) || item === logoWrap || item.contains(logo) || item.querySelector('img,svg')) return;
        if (item.children.length > 1) return;
        const label = textOf(item).toUpperCase().replace(/\s+/g,' ').trim();
        if (!/^[A-Z]{1,3}$/.test(label)) return;
        const beforeTitle = !title || !!(item.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (!beforeTitle) return;
        const classHint = /badge|tag|abbr|acronym|initial|sigla|monogram|short-name|brand-code/i.test(String(item.className || ''));
        const isCompactPill = item.tagName === 'SPAN' || item.tagName === 'SMALL' ||
          (item.getBoundingClientRect().width > 0 && item.getBoundingClientRect().height <= 44);
        if (classHint || isCompactPill) item.remove();
      });

      card.classList.add('lqe-equal-height-card');
    });
  }

  function profileAvatarFallback(root) {
    if (activePage() !== 'profile') return;
    const placeholder = root.querySelector('.profile-identity .profile-photo-placeholder,.profile-identity .profile-photo-wrap .profile-avatar-placeholder');
    if (!placeholder) return;
    const image = placeholder.querySelector('img');
    const illustration = placeholder.querySelector('svg');
    if (image && image.getAttribute('src')) return;
    if (illustration) return;
    if (typeof window.lqeStudentAvatarSource !== 'function') return;
    const name = textOf(root.querySelector('.profile-identity h2')) || 'Profissional';
    const genderField = root.querySelector('[name="gender"],[name="sex"]');
    const source = window.lqeStudentAvatarSource({name,gender:genderField?.value || ''});
    if (!source) return;
    const avatar = document.createElement('img');
    avatar.className = 'profile-photo lqe-profile-illustration';
    avatar.alt = 'Avatar ilustrado do perfil profissional';
    avatar.loading = 'lazy';
    avatar.src = source;
    avatar.addEventListener('error', () => {
      if (avatar.dataset.fallbackTried === 'true') return;
      avatar.dataset.fallbackTried = 'true';
      avatar.remove();
      placeholder.classList.add('lqe-profile-avatar-fallback');
      placeholder.textContent = ' ';
    }, {once:true});
    placeholder.replaceChildren(avatar);
    placeholder.classList.add('lqe-profile-avatar-fallback');
  }

  function findPanelHeading(panel) {
    return panel.querySelector('.panel-header h2,.panel-header h3,h2,h3')?.textContent?.trim() || '';
  }

  function createNewsPanel() {
    const panel = document.createElement('section');
    panel.className = 'panel master-admin-panel lqe-admin-news-panel';
    panel.innerHTML =
      '<header class="panel-header lqe-admin-news-heading">' +
        '<div><span class="eyebrow">COMUNICAÇÃO DA PLATAFORMA</span><h2>Avisos</h2><p>Cadastre comunicados e escolha se serão exibidos na Visão clínica.</p></div>' +
      '</header>' +
      '<form id="lqe-admin-news-inline-form" class="lqe-admin-news-form">' +
        '<div class="lqe-admin-news-fields">' +
          '<label class="field"><span>Título do aviso</span><input name="title" type="text" maxlength="120" required placeholder="Ex.: Atualização do sistema"></label>' +
          '<label class="field"><span>Categoria</span><input name="category" type="text" maxlength="40" value="NOVIDADES" placeholder="NOVIDADES"></label>' +
          '<label class="field lqe-admin-news-field-wide"><span>Subtítulo</span><input name="subtitle" type="text" maxlength="180" placeholder="Resumo breve do comunicado"></label>' +
          '<label class="field lqe-admin-news-field-wide"><span>Mensagem</span><textarea name="body" rows="4" required placeholder="Escreva o comunicado para os profissionais..."></textarea></label>' +
        '</div>' +
        '<div class="lqe-admin-news-form-footer"><label class="lqe-admin-news-publish"><input type="checkbox" name="published" checked><span>Publicar na Visão clínica</span></label><button type="submit" class="button button-primary"><i data-lucide="send"></i>Salvar aviso</button><span id="lqe-admin-news-form-status" class="muted" aria-live="polite"></span></div>' +
      '</form>' +
      '<div class="lqe-admin-news-list-wrap"><div class="lqe-admin-news-list-heading"><div><h3>Avisos cadastrados</h3><p>Edite, publique ou remova comunicados existentes.</p></div><button type="button" class="button button-secondary" data-admin-news-refresh><i data-lucide="refresh-cw"></i>Atualizar lista</button></div><div class="lqe-admin-news-list" data-admin-news-list><p class="muted">Carregando avisos cadastrados…</p></div></div>';
    return panel;
  }

  async function loadAdminNews(panel) {  async function loadAdminNews(panel) {
    const list = panel?.querySelector('[data-admin-news-list]');
    const client = window.lqeNewsDb;
    if (!list || !client || list.dataset.loaded === 'true') return;
    list.dataset.loaded = 'true';
    try {
      const result = await client.from('platform_news').select('id,title,subtitle,category,published,created_at').order('created_at',{ascending:false});
      if (result.error) throw result.error;
      const rows = result.data || [];
      if (!rows.length) {
        list.innerHTML = '<div class="empty-inline"><strong>Nenhum aviso cadastrado</strong><p>Crie o primeiro comunicado para exibi-lo na Visão clínica.</p></div>';
        return;
      }
      list.replaceChildren();
      rows.forEach(row => {
        const item = document.createElement('article');
        item.className = 'lqe-admin-news-item';
        const copy = document.createElement('div');
        copy.className = 'lqe-admin-news-copy';
        const heading = document.createElement('strong');
        heading.textContent = row.title || 'Aviso sem título';
        const subtitle = document.createElement('p');
        subtitle.textContent = row.subtitle || row.category || 'Comunicado da plataforma';
        const meta = document.createElement('small');
        meta.textContent = row.created_at ? new Date(row.created_at).toLocaleDateString('pt-BR') : 'Sem data';
        copy.append(heading,subtitle,meta);
        const actions = document.createElement('div');
        actions.className = 'lqe-admin-news-actions';
        const status = document.createElement('span');
        status.className = 'lqe-status-pill ' + (row.published ? 'is-success' : 'is-neutral');
        status.textContent = row.published ? 'Publicado' : 'Rascunho';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'button button-secondary';
        edit.dataset.newsEdit = row.id;
        edit.textContent = 'Editar';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'button button-secondary';
        remove.dataset.newsDelete = row.id;
        remove.textContent = 'Excluir';
        actions.append(status,edit,remove);
        item.append(copy,actions);
        list.appendChild(item);
      });
    } catch (error) {
      list.dataset.loaded = 'false';
      list.innerHTML = '<p class="muted">Não foi possível carregar os avisos. Atualize a tela e tente novamente.</p>';
      console.warn('[Legado] Avisos da plataforma:',error);
    }
  }

  function setupAdminTabs(root) {
    if (activePage() !== 'admin') return;
    const existingTabs = root.querySelector('.lqe-admin-workspace');
    if (existingTabs) {
      root.dataset.lqeAdminTabsReady = 'true';
      const newsPanel = existingTabs.querySelector('.lqe-admin-news-panel');
      if (newsPanel) loadAdminNews(newsPanel);
      return;
    }

    // O conteúdo da Administração é remontado pelo renderizador ao trocar de rota.
    // A presença de uma flag antiga no #page-content não pode impedir recriar as abas.
    root.dataset.lqeAdminTabsReady = 'false';

    const teacherPanel =
      root.querySelector('.master-admin-panel:not(.master-access-audit):not(.lqe-admin-news-panel)') ||
      root.querySelector('#master-teachers-root')?.closest('.panel') ||
      root.querySelector('#master-teachers-root')?.parentElement;
    const metrics = root.querySelector('.master-kpi-grid');
    let audit = root.querySelector('.master-access-audit');
    if (!audit && root.querySelector('#master-access-audit-root')) {
      audit = root.querySelector('#master-access-audit-root').closest('.panel') || root.querySelector('#master-access-audit-root');
      if (!audit.classList.contains('master-access-audit')) audit.classList.add('master-access-audit');
    }
    const hasAdminContent = !!(teacherPanel || metrics || audit || root.querySelector('#master-teachers-root'));
    if (!hasAdminContent) return;

    const heading = root.querySelector('.page-heading') || root.querySelector('#page-title')?.parentElement;
    const tabs = document.createElement('section');
    tabs.className = 'lqe-admin-workspace';
    tabs.innerHTML =
      '<div class="lqe-admin-tabs" role="tablist" aria-label="Seções da Administração">' +
        '<button type="button" class="lqe-admin-tab is-active" role="tab" aria-selected="true" data-admin-tab="teachers">Professores e Permissões</button>' +
        '<button type="button" class="lqe-admin-tab" role="tab" aria-selected="false" data-admin-tab="news">Comunicados e Avisos</button>' +
        '<button type="button" class="lqe-admin-tab" role="tab" aria-selected="false" data-admin-tab="security">Segurança e Acessos</button>' +
      '</div>' +
      '<div class="lqe-admin-tab-panel is-active" role="tabpanel" data-admin-panel="teachers"></div>' +
      '<div class="lqe-admin-tab-panel" role="tabpanel" data-admin-panel="news" hidden></div>' +
      '<div class="lqe-admin-tab-panel" role="tabpanel" data-admin-panel="security" hidden></div>';
    if (heading?.parentElement === root) heading.insertAdjacentElement('afterend',tabs);
    else root.prepend(tabs);

    const teachers = tabs.querySelector('[data-admin-panel="teachers"]');
    const news = tabs.querySelector('[data-admin-panel="news"]');
    const security = tabs.querySelector('[data-admin-panel="security"]');

    if (metrics) teachers.appendChild(metrics);
    if (teacherPanel && teacherPanel !== tabs && !tabs.contains(teacherPanel)) teachers.appendChild(teacherPanel);

    const commPanels = Array.from(root.querySelectorAll('.panel,.master-admin-panel')).filter(panel => {
      if (panel === teacherPanel || panel === audit || tabs.contains(panel)) return false;
      return /avisos|comunicados|not[ií]cias/i.test(findPanelHeading(panel));
    });
    commPanels.forEach(panel => news.appendChild(panel));

    if (!news.querySelector('.lqe-admin-news-panel')) {
      const newsPanel = createNewsPanel();
      news.appendChild(newsPanel);
      loadAdminNews(newsPanel);
    } else {
      loadAdminNews(news.querySelector('.lqe-admin-news-panel'));
    }

    if (audit && !security.contains(audit)) security.appendChild(audit);
    if (!security.children.length) {
      const securityPanel = document.createElement('section');
      securityPanel.className = 'panel master-admin-panel master-access-audit';
      securityPanel.innerHTML = '<h2>Relatório de segurança e acessos</h2><p class="muted">O relatório será exibido quando os registros estiverem disponíveis.</p>';
      security.appendChild(securityPanel);
    }

    tabs.querySelectorAll('[data-admin-tab]').forEach(button => {
      button.addEventListener('click',() => {
        const selected = button.dataset.adminTab;
        tabs.querySelectorAll('[data-admin-tab]').forEach(tab => {
          const active = tab === button;
          tab.classList.toggle('is-active',active);
          tab.setAttribute('aria-selected',String(active));
        });
        tabs.querySelectorAll('[data-admin-panel]').forEach(panel => {
          const active = panel.dataset.adminPanel === selected;
          panel.hidden = !active;
          panel.classList.toggle('is-active',active);
        });
      });
    });

    root.dataset.lqeAdminTabsReady = 'true';
  }

  function arrangeDashboard(root) {  function arrangeDashboard(root) {
    if (activePage() !== 'dashboard') return;
    const welcome = root.querySelector('.dashboard-welcome');
    const layout = root.querySelector('.dashboard-layout');
    const primary = layout?.querySelector('.dashboard-primary');
    const secondary = layout?.querySelector('.dashboard-secondary');
    const metrics = root.querySelector('.dashboard-metrics,.metric-grid');
    if (welcome) {
      welcome.classList.add('lqe-dashboard-welcome');
      let actions = welcome.querySelector('.lqe-dashboard-header-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'lqe-dashboard-header-actions';
        welcome.appendChild(actions);
      }
      const newAppointment = root.querySelector('.dashboard-main-action');
      if (newAppointment && newAppointment.parentElement !== actions) actions.appendChild(newAppointment);
      let reportAction = Array.from(root.querySelectorAll('button,a,[role="button"]')).find(control => {
        if (control.classList.contains('dashboard-main-action') || control.closest('.lqe-dashboard-header-actions')) return false;
        return /criar relat[oó]rio/i.test(textOf(control));
      });
      if (!reportAction) {
        reportAction = document.createElement('button');
        reportAction.type = 'button';
        reportAction.className = 'button button-secondary lqe-dashboard-report-action';
        reportAction.innerHTML = '<i data-lucide="file-plus-2"></i><span>+ Criar relatório</span>';
        reportAction.addEventListener('click',() => {
          const documents = document.querySelector('#sidebar .nav-item[data-page="documents"]');
          if (documents) documents.click();
        });
      } else {
        reportAction.classList.add('button','button-secondary','lqe-dashboard-report-action');
        reportAction.classList.remove('button-primary','dashboard-main-action');
      }
      if (reportAction.parentElement !== actions) actions.appendChild(reportAction);
    }
    if (metrics && welcome && metrics.parentElement !== root) welcome.insertAdjacentElement('afterend',metrics);
    if (layout && metrics && metrics.nextElementSibling !== layout) metrics.insertAdjacentElement('afterend',layout);

    if (primary) {
      const panels = Array.from(primary.querySelectorAll('.panel'));
      const appointmentPanel = panels.find(panel => /pr[oó]ximos atendimentos/i.test(findPanelHeading(panel)));
      if (appointmentPanel && appointmentPanel.parentElement !== primary) primary.prepend(appointmentPanel);

      const chartPanels = panels.filter(panel => /hor[aá]rios que voc[eê] mais atende|perfis de alunos/i.test(findPanelHeading(panel)));
      if (chartPanels.length >= 2) {
        let charts = primary.querySelector('.lqe-dashboard-charts');
        if (!charts) {
          charts = document.createElement('div');
          charts.className = 'lqe-dashboard-charts';
          primary.appendChild(charts);
        }
        chartPanels.forEach(panel => charts.appendChild(panel));
      }
    }
    if (secondary) {
      const birthday = root.querySelector('.lqe-clinic-birthdays');
      if (birthday && birthday.parentElement !== secondary) secondary.appendChild(birthday);
      const financePanel = Array.from(root.querySelectorAll('.panel')).find(panel => /resumo financeiro/i.test(findPanelHeading(panel)));
      if (financePanel && financePanel.parentElement !== secondary) secondary.appendChild(financePanel);
      const children = Array.from(secondary.children);
      children.sort((a,b) => {
        const rank = element => {
          const label = findPanelHeading(element) + ' ' + textOf(element).slice(0,120);
          if (/a[cç][oõ]es frequentes|atalhos|a[cç][oõ]es r[aá]pidas/i.test(label)) return 0;
          if (element.classList.contains('lqe-clinic-birthdays') || /aniversariantes/i.test(label)) return 1;
          if (/resumo financeiro/i.test(label)) return 2;
          return 3;
        };
        return rank(a)-rank(b);
      });
      children.forEach(child => secondary.appendChild(child));
    }
    const news = root.querySelector('.clinic-news-section');
    if (news && news !== root.lastElementChild) root.appendChild(news);
  }

  document.addEventListener('lqe:platform-news-updated',() => {
    const root = pageRoot();
    const panel = root?.querySelector('.lqe-admin-news-panel');
    if (!panel) return;
    const list = panel.querySelector('[data-admin-news-list]');
    if (list) list.dataset.loaded = 'false';
    loadAdminNews(panel);
  });


  async function saveInlineAdminNews(form) {
    const client = window.lqeNewsDb;
    const status = form.querySelector('#lqe-admin-news-form-status');
    const submit = form.querySelector('button[type="submit"]');
    if (!client) {
      if (status) status.textContent = 'Conexão indisponível. Atualize a tela e tente novamente.';
      return;
    }
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const subtitle = String(data.get('subtitle') || '').trim();
    const category = String(data.get('category') || '').trim() || 'NOVIDADES';
    const body = String(data.get('body') || '').trim();
    if (!title || !body) {
      if (status) status.textContent = 'Preencha o título e a mensagem.';
      return;
    }
    if (submit) submit.disabled = true;
    if (status) status.textContent = 'Salvando aviso…';
    const bodyHtml = body.split(/\n{2,}/).map(paragraph =>
      '<p>' + escapeHTML(paragraph).replace(/\n/g,'<br>') + '</p>'
    ).join('');
    try {
      const result = await client.from('platform_news').insert({
        title,
        subtitle,
        category,
        body_html: bodyHtml,
        image_url: null,
        published: data.has('published'),
        updated_at: new Date().toISOString()
      }).select('id');
      if (result.error) throw result.error;
      form.reset();
      form.elements.category.value = 'NOVIDADES';
      form.elements.published.checked = true;
      if (status) status.textContent = 'Aviso salvo com sucesso.';
      const panel = form.closest('.lqe-admin-news-panel');
      const list = panel?.querySelector('[data-admin-news-list]');
      if (list) list.dataset.loaded = 'false';
      if (panel) loadAdminNews(panel);
      document.dispatchEvent(new Event('lqe:platform-news-updated'));
    } catch (error) {
      console.warn('[Legado] Não foi possível salvar o aviso.',error);
      if (status) status.textContent = error?.message || 'Não foi possível salvar o aviso.';
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  document.addEventListener('submit',event => {
    if (event.target?.id !== 'lqe-admin-news-inline-form') return;
    event.preventDefault();
    saveInlineAdminNews(event.target);
  });

  document.addEventListener('click',event => {
    const refresh = event.target.closest('[data-admin-news-refresh]');
    if (!refresh) return;
    const panel = refresh.closest('.lqe-admin-news-panel');
    const list = panel?.querySelector('[data-admin-news-list]');
    if (list) list.dataset.loaded = 'false';
    if (panel) loadAdminNews(panel);
  });

  function fixFooter() {
    const footer = document.querySelector('#workspace > .main-area > .app-footer,#workspace .main-area > .app-footer,#workspace .app-footer');
    if (!footer) return;
    footer.classList.add('lqe-footer-safe');
    Object.assign(footer.style,{
      boxSizing:'border-box',
      display:'flex',
      width:'100%',
      minWidth:'0',
      maxWidth:'100%',
      flexWrap:'wrap',
      alignItems:'center',
      justifyContent:'space-between',
      gap:'10px 18px',
      padding:'14px clamp(16px,2.4vw,34px) 18px',
      overflow:'visible',
      whiteSpace:'normal'
    });
    Array.from(footer.children).forEach((child,index) => {
      Object.assign(child.style,{
        boxSizing:'border-box',
        minWidth:'0',
        maxWidth:'100%',
        whiteSpace:'normal',
        overflowWrap:'anywhere',
        flex:index===0?'1 1 280px':'0 1 auto'
      });
    });
  }


  async function saveInlineAdminNews(form) {
    const client = window.lqeNewsDb;
    const status = form.querySelector('#lqe-admin-news-form-status');
    const submit = form.querySelector('button[type="submit"]');
    if (!client) {
      if (status) status.textContent = 'Conexão indisponível. Atualize a tela e tente novamente.';
      return;
    }
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const subtitle = String(data.get('subtitle') || '').trim();
    const category = String(data.get('category') || '').trim() || 'NOVIDADES';
    const body = String(data.get('body') || '').trim();
    if (!title || !body) {
      if (status) status.textContent = 'Preencha o título e a mensagem.';
      return;
    }
    if (submit) submit.disabled = true;
    if (status) status.textContent = 'Salvando aviso…';
    const bodyHtml = body.split(/\n{2,}/).map(paragraph =>
      '<p>' + escapeHTML(paragraph).replace(/\n/g,'<br>') + '</p>'
    ).join('');
    try {
      const result = await client.from('platform_news').insert({
        title,
        subtitle,
        category,
        body_html: bodyHtml,
        image_url: null,
        published: data.has('published'),
        updated_at: new Date().toISOString()
      }).select('id');
      if (result.error) throw result.error;
      form.reset();
      form.elements.category.value = 'NOVIDADES';
      form.elements.published.checked = true;
      if (status) status.textContent = 'Aviso salvo com sucesso.';
      const panel = form.closest('.lqe-admin-news-panel');
      const list = panel?.querySelector('[data-admin-news-list]');
      if (list) list.dataset.loaded = 'false';
      if (panel) loadAdminNews(panel);
      document.dispatchEvent(new Event('lqe:platform-news-updated'));
    } catch (error) {
      console.warn('[Legado] Não foi possível salvar o aviso.',error);
      if (status) status.textContent = error?.message || 'Não foi possível salvar o aviso.';
    } finally {
      if (submit) submit.disabled = false;
    }
  }

  document.addEventListener('submit',event => {
    if (event.target?.id !== 'lqe-admin-news-inline-form') return;
    event.preventDefault();
    saveInlineAdminNews(event.target);
  });

  document.addEventListener('click',event => {
    const refresh = event.target.closest('[data-admin-news-refresh]');
    if (!refresh) return;
    const panel = refresh.closest('.lqe-admin-news-panel');
    const list = panel?.querySelector('[data-admin-news-list]');
    if (list) list.dataset.loaded = 'false';
    if (panel) loadAdminNews(panel);
  });

  function apply() {
    if (running) return;
    running = true;
    try {
      const root = pageRoot();
      if (!root) return;
      normalizeCsvControls(root);
      decoratePagination(root);
      decorateMasterControls(root);
      decorateStudentAvatarCells(root);
      removeDuplicateAppointmentInitials(root);
      refineRecommendedCards(root);
      profileAvatarFallback(root);
      if (activePage() === 'admin') {
        setupAdminTabs(root);
        const newsPanel = root.querySelector('.lqe-admin-news-panel');
        if (newsPanel) loadAdminNews(newsPanel);
      }
      fixFooter();
      if (activePage() === 'dashboard') {
        enhanceNotificationNotice(root);
        arrangeDashboard(root);
      }
      if (typeof window.Chart !== 'undefined' && window.Chart.defaults?.font) {
        window.Chart.defaults.font.family = 'Poppins, sans-serif';
      }
    } finally {
      running = false;
    }
  }

  const root = pageRoot();
  if (root) new MutationObserver(schedule).observe(root,{
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:['class','hidden']
  });
  document.addEventListener('click',event => {
    if (event.target.closest('#sidebar .nav-item[data-page],#topbar-profile,#sidebar-profile')) {
      window.setTimeout(schedule,90);
      window.setTimeout(schedule,340);
    }
  },true);
  window.addEventListener('lqe-news-db-ready',() => {
    schedule();
    window.setTimeout(schedule,350);
  });
  document.addEventListener('error',event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (!image.matches('.profile-identity .profile-photo,.profile-identity .lqe-profile-illustration')) return;
    const placeholder = image.closest('.profile-photo-placeholder');
    if (!placeholder || typeof window.lqeStudentAvatarSource !== 'function') return;
    const source = window.lqeStudentAvatarSource({name:'Perfil profissional',gender:''});
    if (source && image.src !== source) image.src = source;
  },true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',schedule,{once:true});
  else schedule();
  window.setTimeout(schedule,500);
  window.setTimeout(schedule,1300);
})();