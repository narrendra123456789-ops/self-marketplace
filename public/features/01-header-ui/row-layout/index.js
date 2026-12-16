(function() {
  function removeGreenDividers() {
    document.querySelectorAll('div, section, p, span').forEach(el => {
      if (el.closest('header, nav, #sm-lang-picker, #sm-fresh-login')) return;
      const txt = (el.textContent || '').trim();
      if (/^All\s*\(\d+\)/i.test(txt)) {
        const bar = el.parentElement && el.parentElement.offsetWidth > 500 ? el.parentElement : el;
        if (bar && !bar.querySelector('button[style*="dc2626"], img')) {
          bar.style.display = 'none';
        }
      }
    });
  }
  removeGreenDividers();
  setInterval(removeGreenDividers, 600);
})();
