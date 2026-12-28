/* Mantém a tela e a seção financeira escolhidas ao atualizar a página. */
(() => {
  const PAGE_KEY = 'lqe:last-active-page';
  const FINANCE_KEY = 'lqe:last-finance-view';
  const read = key => { try { return localStorage.getItem(key) || ''; } catch (_) { return ''; } };
  const write = (key,value) => { try { localStorage.setItem(key,String(value)); } catch (_) {} };

  document.addEventListener('click', event => {
    const financeView = event.target.closest('.finance-nav-item[data-view],[data-action="finance-open-view"][data-view]');
    if (financeView) write(FINANCE_KEY,financeView.dataset.view || 'transactions');

    const pageButton = event.target.closest('.nav-item[data-page]');
    if (pageButton?.dataset.page) write(PAGE_KEY,pageButton.dataset.page);

    window.setTimeout(() => {
      const activePage = document.querySelector('#sidebar .nav-item.is-active[data-page]');
      if (activePage?.dataset.page) write(PAGE_KEY,activePage.dataset.page);
      const activeView = document.querySelector('#page-content .finance-nav-item.is-active[data-view],#page-content .finance-nav-item.active[data-view],#page-content [data-action="finance-open-view"].is-active[data-view]');
      if (activeView?.dataset.view) write(FINANCE_KEY,activeView.dataset.view);
    },180);
  }, true);

  const findPageButton = page => Array.from(document.querySelectorAll('#sidebar .nav-item[data-page],.topnav-menu .nav-item[data-page]'))
    .find(button => button.dataset.page === page);

  let attempts = 0;
  let readySince = 0;
  let pageRestored = false;
  let financeViewRestored = false;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (attempts > 160) {
      window.clearInterval(timer);
      return;
    }

    const workspace = document.querySelector('#workspace');
    const pageContent = document.querySelector('#page-content');
    if (!workspace || !pageContent || workspace.offsetWidth === 0 || !pageContent.childElementCount) {
      readySince = 0;
      return;
    }
    if (!readySince) {
      readySince = Date.now();
      return;
    }
    if (Date.now() - readySince < 900) return;

    const savedPage = read(PAGE_KEY);
    if (!pageRestored) {
      if (!savedPage) {
        pageRestored = true;
      } else {
        const pageButton = findPageButton(savedPage);
        if (!pageButton) return;
        const isActive = pageButton.classList.contains('is-active') ||
          !!document.querySelector('#sidebar .nav-item.is-active[data-page="' + savedPage + '"]');
        if (!isActive) pageButton.click();
        pageRestored = true;
      }
    }

    if (pageRestored && savedPage === 'finance' && !financeViewRestored) {
      const savedView = read(FINANCE_KEY);
      if (!savedView) {
        financeViewRestored = true;
      } else {
        const viewButton = Array.from(document.querySelectorAll('#page-content .finance-nav-item[data-view],#page-content [data-action="finance-open-view"][data-view]'))
          .find(button => button.dataset.view === savedView);
        if (viewButton) {
          const active = viewButton.classList.contains('is-active') ||
            viewButton.classList.contains('active') ||
            viewButton.getAttribute('aria-current') === 'page';
          if (!active) viewButton.click();
          financeViewRestored = true;
        }
      }
    }

    if (pageRestored && (savedPage !== 'finance' || financeViewRestored)) window.clearInterval(timer);
  }, 250);
})();
