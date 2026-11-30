(() => {
  const root = document.documentElement;
  const langButton = document.querySelector('.lang-toggle');
  const menuButton = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#nav-menu');
  const copyButton = document.querySelector('[data-copy-email]');
  const titles = { en: document.title, vi: root.dataset.titleVi };
  const say = (en, vi) => (root.lang === 'vi' ? vi : en);

  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? say('Close', 'Đóng') : 'Menu';
  }

  function applyLang(lang) {
    root.lang = lang;
    document.title = titles[lang];
    langButton.textContent = say('Tiếng Việt', 'English');
    // Full tags on purpose: the CSS that hides the inactive language only matches bare "en"/"vi".
    langButton.lang = say('vi-VN', 'en-US');
    document.querySelectorAll('[data-label-vi]').forEach((el) => {
      el.dataset.labelEn ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', say(el.dataset.labelEn, el.dataset.labelVi));
    });
    setMenu(false);
  }

  // The inline script in <head> has already chosen root.lang, so the other language never flashes.
  applyLang(root.lang);

  langButton.addEventListener('click', () => {
    const next = say('vi', 'en');
    try { localStorage.setItem('portfolio_lang', next); } catch { /* private mode: choice lasts for this page only */ }
    applyLang(next);
  });
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); }
  });

  copyButton?.addEventListener('click', async () => {
    const status = document.querySelector('[data-copy-status]');
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
      status.textContent = say('Email address copied', 'Đã sao chép địa chỉ email');
    } catch {
      status.textContent = say('Copy is blocked here. Select the address instead.', 'Trình duyệt chặn sao chép. Hãy bôi đen địa chỉ email.');
    }
    setTimeout(() => { status.textContent = ''; }, 3000);
  });
})();
