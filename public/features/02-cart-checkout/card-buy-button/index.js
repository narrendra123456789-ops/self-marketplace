setInterval(() => {
  document.querySelectorAll('button').forEach(btn => {
    if (btn.closest('header, nav')) return;
    const t = (btn.textContent || '').trim();
    if (t === '+ Cart' || t === 'Cart') btn.style.display = 'none';
    if (t === 'Buy' || t.includes('Buy')) {
      btn.style.background = '#dc2626';
      btn.style.color = '#ffffff';
      btn.style.borderRadius = '6px';
      btn.style.fontWeight = '700';
    }
  });
}, 1000);
