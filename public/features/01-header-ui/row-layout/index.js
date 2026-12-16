(function() {
  function hideThickGreenBars() {
    document.querySelectorAll('div, section, bar').forEach(el => {
      if (el.closest('header, nav, #modLangVoice')) return;
      const txt = (el.textContent || '').trim();
      const h = el.offsetHeight;
      const bg = window.getComputedStyle(el).backgroundColor;
      // Agar koi patti sirf "All (11)" dikha rahi hai ya moti dark green divider bar hai
      if ((/^All\s*\(\d+\)/i.test(txt) && h >= 24 && h <= 65) || (el.children.length <= 2 && txt.length < 15 && bg.includes('15, 118, 110'))) {
        el.style.display = 'none';
      }
    });
  }
  hideThickGreenBars();
  setInterval(hideThickGreenBars, 800);
})();
