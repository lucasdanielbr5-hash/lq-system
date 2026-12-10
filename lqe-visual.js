(() => {
  'use strict';

  const brainArt = '<div class="lq-brain-art" aria-hidden="true">' +
    '<svg viewBox="0 0 210 170" role="presentation">' +
      '<defs>' +
        '<linearGradient id="lq-brain-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0e2"/><stop offset="1" stop-color="#d9c8ff"/></linearGradient>' +
        '<linearGradient id="lq-book-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a3f3"/><stop offset="1" stop-color="#806bd1"/></linearGradient>' +
      '</defs>' +
      '<ellipse class="brain-glow" cx="105" cy="83" rx="65" ry="61" fill="#d9c8ff" opacity=".5"/>' +
      '<path d="M104 38 C90 20 63 29 62 49 C42 53 42 78 55 88 C48 110 69 126 87 116 C96 133 112 132 119 118 C140 127 159 111 151 92 C169 76 157 53 140 51 C139 30 116 22 104 38Z" fill="url(#lq-brain-fill)" stroke="#bd9fe8" stroke-width="2"/>' +
      '<path d="M105 38 C101 55 109 66 103 81 C98 95 107 107 119 118" fill="none" stroke="#bd9fe8" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M75 58 C87 50 96 58 94 69 M126 51 C115 49 110 58 115 67 M61 82 C75 75 83 85 80 95 M137 77 C126 72 119 82 124 91" fill="none" stroke="#c59edc" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M80 83 Q85 91 91 83 M119 83 Q125 91 131 83" fill="none" stroke="#5b4a77" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M99 98 Q106 105 113 98" fill="none" stroke="#a45f92" stroke-width="2" stroke-linecap="round"/>' +
      '<g class="brain-book">' +
        '<path d="M57 105 Q79 94 104 111 L104 139 Q79 122 57 134Z" fill="#fffdf7" stroke="#9f8bd7" stroke-width="2"/>' +
        '<path d="M104 111 Q130 94 154 105 L154 134 Q129 122 104 139Z" fill="url(#lq-book-fill)" stroke="#8f7acb" stroke-width="2"/>' +
        '<path d="M104 111 L104 139" stroke="#8f7acb" stroke-width="2"/>' +
        '<path d="M68 112 Q83 107 95 116 M68 120 Q83 115 95 124 M115 116 Q130 107 144 112 M115 124 Q130 115 144 120" fill="none" stroke="#b4a6da" stroke-width="1.5" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="brain-spark" fill="#d9f36b"><path d="M31 48 L35 59 L46 63 L35 67 L31 78 L27 67 L16 63 L27 59Z"/></g>' +
      '<g class="brain-spark" fill="#d9f36b"><path d="M177 40 L180 48 L188 51 L180 54 L177 62 L174 54 L166 51 L174 48Z"/></g>' +
      '<g class="brain-spark" fill="#aa98e8"><circle cx="173" cy="100" r="4"/></g>' +
      '<path d="M52 35 l-5 -6 M161 28 l4 -7 M35 104 l-8 2" stroke="#a994e8" stroke-width="2" stroke-linecap="round"/>' +
    '</svg></div>';

  function addBrainIllustration() {
    const page = document.getElementById('page-content');
    if (!page) return;
    const welcome = page.querySelector('.dashboard-welcome');
    if (!welcome || welcome.querySelector('.lq-brain-art')) return;
    welcome.insertAdjacentHTML('beforeend', brainArt);
    welcome.classList.add('lq-has-brain-illustration');
  }

  const page = document.getElementById('page-content');
  if (page) {
    const observer = new MutationObserver(addBrainIllustration);
    observer.observe(page, { childList: true, subtree: true });
    addBrainIllustration();
  }
})();