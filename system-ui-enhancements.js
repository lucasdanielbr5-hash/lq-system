/* Legado que Ensina — ajustes reais de interface por módulo.
   Vanilla JS: usa componentes, rotas e eventos já existentes. */
(() => {
  'use strict';
  if (window.__lqeSystemPolish) return;
  window.__lqeSystemPolish = true;

  const pageRoot = () => document.getElementById('page-content');
  const activePage = () => document.querySelector('#sidebar .nav-item.is-active[data-page]')?.dataset.page || '';
  const textOf = node => String(node?.innerText || node?.textContent || '').replace(/\s+/g,' ').trim();

  let scheduled = false;
  let applying = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      apply();
    });
  };

  function normalizeCsvControls(root) {
    root.querySelectorAll('button,a,[role="button"]').forEach(button => {
      if (!/(exportar|baixar).{0,50}csv|csv.{0,30}exportar/i.test(textOf(button))) return;
      if (!button.dataset.lqeCsvLabelled) {
        const icon = button.querySelector('svg,i,[data-lucide]');
        button.replaceChildren();
        if (icon) button.appendChild(icon);
        const label = document.createElement('span');
        label.textContent = 'Exportar CSV';
        button.appendChild(label);
        button.dataset.lqeCsvLabelled = 'true';
      }
      button.setAttribute('aria-label','Exportar CSV');
      button.title = 'Exportar CSV';
      button.classList.add('lqe-csv-export');
    });
    root.querySelectorAll('.table-toolbar,.list-toolbar,.table-controls,.toolbar,.filters-row,.search-toolbar,.table-actions,.finance-reference-toolbar,.finance-movements-toolbar').forEach(toolbar => {
      const search = toolbar.querySelector('input[type="search"],input[placeholder*="Buscar" i],input[placeholder*="Pesquisar" i]');
      const csv = toolbar.querySelector('.lqe-csv-export');
      if (search) {
        toolbar.classList.add('lqe-list-toolbar');
        (search.closest('.search-box,.search-field,.search-input-wrap') || search.parentElement)?.classList.add('lqe-list-search');
      }
      if (csv && (csv.parentElement !== toolbar || toolbar.lastElementChild !== csv)) toolbar.appendChild(csv);
    });
  }

  function decoratePagination(root) {
    root.querySelectorAll('.pagination-controls,.pagination,.table-pagination,[class*="pagination"]').forEach(node => {
      node.classList.add('lqe-pagination-safe');
    });
  }

  function removeDuplicateAppointmentInitials(root) {
    const cards = root.querySelectorAll(
      '.appointment-item,.appointment-card,.attendance-item,.schedule-item,.finance-session-card,' +
      '.agenda-slot.agenda-appointment-card,.agenda-upcoming-card,.agenda-upcoming-item,' +
      '.attendance-student-banner,[data-student-card]'
    );
    cards.forEach(card => {
      const canonical = card.querySelector('.student-photo-avatar');
      if (!canonical || !canonical.querySelector('img,svg,.lqe-avatar-inline-art')) return;
      const name = textOf(card.querySelector(
        '.appointment-student-row strong,.agenda-student-name > strong,.agenda-slot-student > strong,' +
        '.agenda-upcoming-identity > strong,.compact-student-block strong,.appointment-student,' +
        '.student-name,[data-student-name],strong,b'
      ));
      const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(word => word[0] || '').join('').toUpperCase();
      card.querySelectorAll(
        '.student-photo-initials,.avatar-initial,.student-initials,.student-avatar-initial,' +
        '.appointment-avatar-initial,.finance-session-initials,.student-monogram,.avatar-initials,' +
        '.avatar,.student-avatar,.avatar-student,.appointment-avatar,.initial-avatar'
      ).forEach(candidate => {
        if (candidate === canonical || canonical.contains(candidate) || candidate.contains(canonical)) return;
        if (candidate.matches('button,[role="button"]') || candidate.querySelector('img,svg,canvas,video')) return;
        const label = textOf(candidate).toUpperCase().replace(/[^A-Z]/g,'');
        if (!label || label.length > 2) return;
        if (label === initials || label === initials.slice(0,1) || /^[A-Z]{1,2}$/.test(label)) candidate.remove();
      });
    });
  }

  function refineRecommendedCards(root) {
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
      Array.from(card.querySelectorAll('span,small,div,b,strong')).forEach(node => {
        if (node === title || node.contains(title) || node === logoWrap || node.contains(logo)) return;
        if (node.querySelector('img,svg') || node.children.length > 1) return;
        const label = textOf(node).toUpperCase().replace(/\s+/g,' ').trim();
        if (!/^[A-Z]{1,3}$/.test(label)) return;
        const beforeTitle = !title || !!(node.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (!beforeTitle) return;
        const classHint = /badge|tag|abbr|acronym|initial|sigla|monogram|brand-code/i.test(String(node.className || ''));
        if (classHint || node.tagName === 'SPAN' || node.tagName === 'SMALL') node.remove();
      });
      card.querySelectorAll('.recommended-card-actions').forEach(actions => actions.classList.add('lqe-card-actions-bottom'));
    });
  }

  function decorateAdminAudit(root) {
    if (activePage() !== 'admin') return;
    root.querySelectorAll('button,a,[role="button"]').forEach(button => {
      if (/^(atualizar lista|atualizar|atualizar relatório)$/i.test(textOf(button))) {
        button.classList.add('button','button-secondary','lqe-admin-refresh');
      }
    });
    root.querySelectorAll('.master-access-audit tbody td').forEach(cell => {
      const label = textOf(cell).toLocaleLowerCase('pt-BR');
      if (!/^(encerrada|saída não registrada|saida nao registrada)$/.test(label) || cell.querySelector('.lqe-status-pill')) return;
      const badge = document.createElement('span');
      badge.className = 'lqe-status-pill ' + (/encerrada/.test(label) ? 'is-success' : 'is-warning');
      badge.textContent = textOf(cell);
      cell.replaceChildren(badge);
    });
  }

  function heading(panel) {
    return textOf(panel?.querySelector('.panel-header h2,.panel-header h3,h2,h3'));
  }

  function createNewsPanel() {
    const panel = document.createElement('section');
    panel.className = 'panel master-admin-panel lqe-admin-news-panel';
    panel.innerHTML =
      '<header class="panel-header"><div><span class="eyebrow">COMUNICAÇÃO DA PLATAFORMA</span><h2>Comunicados e avisos</h2><p>Gerencie os comunicados exibidos na Visão clínica.</p></div>' +
      '<button type="button" class="button button-primary" data-news-new><i data-lucide="plus"></i>Novo aviso</button></header>' +
      '<div class="lqe-admin-news-list-heading"><div><h3>Avisos cadastrados</h3><p>Consulte os comunicados já publicados ou salvos como rascunho.</p></div>' +
      '<button type="button" class="button button-secondary" data-admin-news-refresh><i data-lucide="refresh-cw"></i>Atualizar lista</button></div>' +
      '<div class="lqe-admin-news-list" data-admin-news-list><p class="muted">Carregando avisos cadastrados…</p></div>';
    return panel;
  }

  async function loadAdminNews(panel) {
    const list = panel?.querySelector('[data-admin-news-list]');
    const client = window.lqeNewsDb;
    if (!list || !client || list.dataset.loaded === 'true') return;
    list.dataset.loaded = 'true';
    try {
      const result = await client.from('platform_news').select('id,title,subtitle,category,published,created_at').order('created_at',{ascending:false});
      if (result.error) throw result.error;
      list.replaceChildren();
      const rows = result.data || [];
      if (!rows.length) {
        list.innerHTML = '<div class="empty-inline"><strong>Nenhum aviso cadastrado</strong><p>Crie o primeiro comunicado para exibi-lo na Visão clínica.</p></div>';
        return;
      }
      rows.forEach(row => {
        const item = document.createElement('article');
        item.className = 'lqe-admin-news-item';
        const copy = document.createElement('div');
        copy.className = 'lqe-admin-news-copy';
        const title = document.createElement('strong');
        title.textContent = row.title || 'Aviso sem título';
        const subtitle = document.createElement('p');
        subtitle.textContent = row.subtitle || row.category || 'Comunicado da plataforma';
        const date = document.createElement('small');
        date.textContent = row.created_at ? new Date(row.created_at).toLocaleDateString('pt-BR') : 'Sem data';
        copy.append(title,subtitle,date);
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
      list.textContent = 'Não foi possível carregar os avisos. Atualize a tela e tente novamente.';
      console.warn('[Legado] Avisos da plataforma:',error);
    }
  }

  function setupAdminTabs(root) {
    if (activePage() !== 'admin') return;
    const existing = root.querySelector('.lqe-admin-workspace');
    if (existing) {
      const existingNews = existing.querySelector('.lqe-admin-news-panel');
      if (existingNews) loadAdminNews(existingNews);
      return;
    }

    const metrics = root.querySelector('.master-kpi-grid');
    const teacherPanel =
      root.querySelector('.master-admin-panel:not(.master-access-audit):not(.lqe-admin-news-panel)') ||
      root.querySelector('#master-teachers-root')?.closest('.panel') ||
      root.querySelector('#master-teachers-root')?.parentElement;
    const audit =
      root.querySelector('.master-access-audit') ||
      root.querySelector('#master-access-audit-root')?.closest('.panel') ||
      null;
    if (!metrics && !teacherPanel && !audit && !root.querySelector('#master-teachers-root')) return;

    const pageHeading = root.querySelector('.page-heading') || root.querySelector('#page-title')?.parentElement;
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
    if (pageHeading?.parentElement === root) pageHeading.insertAdjacentElement('afterend',tabs);
    else root.prepend(tabs);

    const teachers = tabs.querySelector('[data-admin-panel="teachers"]');
    const news = tabs.querySelector('[data-admin-panel="news"]');
    const security = tabs.querySelector('[data-admin-panel="security"]');
    if (metrics) teachers.appendChild(metrics);
    if (teacherPanel && !tabs.contains(teacherPanel)) teachers.appendChild(teacherPanel);

    Array.from(root.querySelectorAll('.panel,.master-admin-panel')).forEach(panel => {
      if (panel === teacherPanel || panel === audit || tabs.contains(panel)) return;
      if (/aviso|comunicado|not[ií]cia/i.test(heading(panel))) news.appendChild(panel);
    });

    const newsPanel = createNewsPanel();
    news.appendChild(newsPanel);
    loadAdminNews(newsPanel);

    if (audit) security.appendChild(audit);
    if (!security.children.length) {
      const fallback = document.createElement('section');
      fallback.className = 'panel master-admin-panel master-access-audit';
      fallback.innerHTML = '<h2>Relatório de segurança e acessos</h2><p class="muted">O relatório será exibido nesta área.</p>';
      security.appendChild(fallback);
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
  }

  function arrangeDashboard(root) {
    if (activePage() !== 'dashboard') return;
    const welcome = root.querySelector('.dashboard-welcome');
    const layout = root.querySelector('.dashboard-layout');
    const metrics = root.querySelector('.dashboard-metrics,.metric-grid');
    const primary = layout?.querySelector('.dashboard-primary');
    const secondary = layout?.querySelector('.dashboard-secondary');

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
      // Reutiliza o botão já montado. Procurar apenas fora do cabeçalho
      // fazia cada ciclo do MutationObserver criar mais um botão.
      let report = actions.querySelector('.lqe-dashboard-report-action') ||
        Array.from(actions.querySelectorAll('button,a,[role="button"]')).find(control =>
          /criar relat[oó]rio/i.test(textOf(control)) &&
          !control.classList.contains('dashboard-main-action')
        ) ||
        Array.from(root.querySelectorAll('button,a,[role="button"]')).find(control =>
          /criar relat[oó]rio/i.test(textOf(control)) &&
          !control.classList.contains('dashboard-main-action') &&
          !control.closest('.lqe-dashboard-header-actions')
        );
      if (report) {
        actions.querySelectorAll('.lqe-dashboard-report-action').forEach(duplicate => {
          if (duplicate !== report) duplicate.remove();
        });
      }
      if (!report) {
        report = document.createElement('button');
        report.type = 'button';
        report.className = 'button button-secondary lqe-dashboard-report-action';
        report.innerHTML = '<i data-lucide="file-plus-2"></i><span>+ Criar relatório</span>';
        report.addEventListener('click',() => document.querySelector('#sidebar .nav-item[data-page="documents"]')?.click());
      } else {
        report.classList.add('button','button-secondary','lqe-dashboard-report-action');
      }
      if (report.parentElement !== actions) actions.appendChild(report);
    }

    if (metrics && welcome && metrics.parentElement !== root) welcome.insertAdjacentElement('afterend',metrics);
    if (layout && metrics && layout.previousElementSibling !== metrics) metrics.insertAdjacentElement('afterend',layout);

    if (primary) {
      const panels = Array.from(primary.querySelectorAll('.panel'));
      const upcoming = panels.find(panel => /pr[oó]ximos atendimentos/i.test(heading(panel)));
      if (upcoming && upcoming.parentElement !== primary) primary.prepend(upcoming);
      const chartsList = panels.filter(panel => /hor[aá]rios que voc[eê] mais atende|perfis de alunos/i.test(heading(panel)));
      if (chartsList.length >= 2) {
        let charts = primary.querySelector('.lqe-dashboard-charts');
        if (!charts) {
          charts = document.createElement('div');
          charts.className = 'lqe-dashboard-charts';
          primary.appendChild(charts);
        }
        chartsList.forEach((panel,index) => {
          const currentAtIndex = charts.children[index] || null;
          if (panel.parentElement !== charts || currentAtIndex !== panel) {
            charts.insertBefore(panel,currentAtIndex);
          }
        });
      }
    }

    if (secondary) {
      const finance = Array.from(root.querySelectorAll('.panel')).find(panel => /resumo financeiro/i.test(heading(panel)));
      if (finance && finance.parentElement !== secondary) secondary.appendChild(finance);
      const children = Array.from(secondary.children);
      children.sort((a,b) => {
        const rank = node => {
          const label = heading(node)+' '+textOf(node).slice(0,120);
          if (/ações frequentes|atalhos|ações rápidas/i.test(label)) return 0;
          if (/resumo financeiro/i.test(label)) return 2;
          return 3;
        };
        return rank(a)-rank(b);
      });
      children.forEach((node,index) => {
        const currentAtIndex = secondary.children[index] || null;
        if (node.parentElement !== secondary || currentAtIndex !== node) {
          secondary.insertBefore(node,currentAtIndex);
        }
      });
    }

  }

  function enhanceNotificationNotice(root) {
    root.querySelectorAll('.browser-notification-prompt,.browser-notification-banner,.notification-permission-banner,.notification-banner,[data-notification-prompt]').forEach(notice => {
      if (notice.dataset.lqeNoticeReady === 'true') return;
      notice.dataset.lqeNoticeReady = 'true';
      notice.classList.add('lqe-browser-notice');
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'lqe-browser-notice-close';
      close.setAttribute('aria-label','Dispensar aviso');
      close.textContent = '×';
      close.addEventListener('click',() => notice.remove());
      notice.appendChild(close);
    });
  }

  function fixFooter() {
    const footer = document.querySelector('#workspace .main-area > .app-footer');
    if (!footer) return;
    footer.classList.add('lqe-footer-safe');
    Object.assign(footer.style,{
      boxSizing:'border-box',display:'flex',width:'100%',minWidth:'0',maxWidth:'100%',
      flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',
      gap:'10px 18px',padding:'14px clamp(16px,2.4vw,34px) 18px',
      overflow:'visible',whiteSpace:'normal'
    });
    Array.from(footer.children).forEach((child,index) => Object.assign(child.style,{
      boxSizing:'border-box',minWidth:'0',maxWidth:'100%',whiteSpace:'normal',
      overflowWrap:'anywhere',flex:index===0?'1 1 280px':'0 1 auto'
    }));
  }

  document.addEventListener('lqe:platform-news-updated',() => {
    const currentRoot = pageRoot();
    const panel = currentRoot?.querySelector('.lqe-admin-news-panel');
    if (!panel) return;
    const list = panel.querySelector('[data-admin-news-list]');
    if (list) list.dataset.loaded = 'false';
    loadAdminNews(panel);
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
    if (applying) return;
    applying = true;
    try {
      const contentRoot = pageRoot();
      if (!contentRoot) return;
      normalizeCsvControls(contentRoot);
      decoratePagination(contentRoot);
      decorateAdminAudit(contentRoot);
      removeDuplicateAppointmentInitials(contentRoot);
      refineRecommendedCards(contentRoot);
      if (activePage() === 'admin') setupAdminTabs(contentRoot);
      if (activePage() === 'dashboard') {
        enhanceNotificationNotice(contentRoot);
        arrangeDashboard(contentRoot);
      }
      fixFooter();
      if (window.Chart?.defaults?.font) window.Chart.defaults.font.family = 'Poppins, sans-serif';
    } finally {
      applying = false;
    }
  }

  const observerRoot = pageRoot();
  if (observerRoot) new MutationObserver(schedule).observe(observerRoot,{childList:true,subtree:true});
  document.addEventListener('click',event => {
    if (event.target.closest('#sidebar .nav-item[data-page],#topbar-profile,#sidebar-profile')) {
      window.setTimeout(schedule,100);
      window.setTimeout(schedule,350);
    }
  },true);
  window.addEventListener('lqe-news-db-ready',() => {
    schedule();
    window.setTimeout(schedule,400);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',schedule,{once:true});
  else schedule();
  window.setTimeout(schedule,700);
})();