(() => {
  'use strict';

  const artMarkup = '<svg viewBox="0 0 220 150" role="presentation" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="lqe-book-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcecdf"/></linearGradient>' +
      '<linearGradient id="lqe-leaf-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#83b88d"/><stop offset="1" stop-color="#39775a"/></linearGradient>' +
    '</defs>' +
    '<circle class="lqe-art-halo" cx="128" cy="76" r="55" fill="#d8ead9" opacity=".68"/>' +
    '<circle cx="128" cy="76" r="43" fill="none" stroke="#9fc9a6" stroke-opacity=".58" stroke-dasharray="2 6"/>' +
    '<ellipse cx="119" cy="128" rx="63" ry="9" fill="#32694b" opacity=".10"/>' +
    '<path d="M49 99 Q79 89 112 108 Q144 89 178 99 L174 124 Q142 115 112 134 Q80 115 53 124Z" fill="url(#lqe-book-fill)" stroke="#9abda0" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M112 108 Q112 119 112 134" fill="none" stroke="#9abda0" stroke-width="1.5"/>' +
    '<path class="lqe-art-stem" d="M112 108 C111 91 112 75 119 56" fill="none" stroke="#39775a" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path class="lqe-art-leaf-left" d="M115 79 C92 78 82 64 85 51 C101 51 115 61 115 79Z" fill="url(#lqe-leaf-fill)"/>' +
    '<path d="M87 52 Q101 63 112 75" fill="none" stroke="#d8ead9" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path class="lqe-art-leaf-right" d="M116 67 C119 45 137 38 151 45 C148 61 134 71 116 67Z" fill="#6da77a"/>' +
    '<path d="M119 64 Q133 53 148 46" fill="none" stroke="#e7f3e8" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M112 92 C100 85 96 78 96 70" fill="none" stroke="#6b9d70" stroke-width="2" stroke-linecap="round"/>' +
    '<g class="lqe-art-spark" fill="#b58a43"><path d="M53 48 L56 56 L64 59 L56 62 L53 70 L50 62 L42 59 L50 56Z"/></g>' +
    '<g class="lqe-art-spark" fill="#7caa80"><path d="M173 70 L175 76 L181 78 L175 80 L173 86 L171 80 L165 78 L171 76Z"/></g>' +
    '<g class="lqe-art-spark" fill="#c19a51"><circle cx="161" cy="28" r="3.3"/></g>' +
    '<circle cx="69" cy="86" r="2.7" fill="#8dbb91" opacity=".8"/>' +
  '</svg>';

  function addMotionArt() {
    const workspace = document.getElementById('workspace');
    const root = document.getElementById('page-content');
    if (!workspace || !root) return;

    const welcome = root.querySelector('.welcome-strip');
    const title = (document.getElementById('page-title')?.textContent || '').trim().toLocaleLowerCase('pt-BR');
    const activeDashboard = !!document.querySelector('#sidebar [data-page="dashboard"].is-active');
    const isDashboard = activeDashboard || title.includes('visão clínica');

    if (welcome && !welcome.querySelector('.lqe-motion-art')) {
      const art = document.createElement('div');
      art.className = 'lqe-motion-art';
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = artMarkup;
      welcome.appendChild(art);
      welcome.classList.add('lqe-has-motion-art');
      return;
    }

    if (!welcome && isDashboard && !root.querySelector('.lqe-dashboard-motion-hero')) {
      const hero = document.createElement('section');
      hero.className = 'lqe-dashboard-motion-hero';
      hero.innerHTML = '<div class="lqe-dashboard-motion-copy"><span>LEGADO QUE ENSINA</span><h2>Aprender é uma jornada.</h2><p>Pequenos avanços também transformam histórias.</p></div><div class="lqe-motion-art" aria-hidden="true">' + artMarkup + '</div>';
      root.prepend(hero);
    }
  }

  const root = document.getElementById('page-content');
  if (root) {
    const observer = new MutationObserver(addMotionArt);
    observer.observe(root, { childList: true, subtree: true });
    addMotionArt();
  }

  const pageTitle = document.getElementById('page-title');
  if (pageTitle) {
    new MutationObserver(addMotionArt).observe(pageTitle, { childList: true, characterData: true, subtree: true });
  }

  document.addEventListener('click', (event) => {
    const navItem = event.target.closest('#sidebar [data-page]');
    if (navItem) requestAnimationFrame(addMotionArt);
  });
})();