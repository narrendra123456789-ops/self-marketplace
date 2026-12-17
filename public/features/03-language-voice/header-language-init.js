
  window.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('self_lang_name');
    if (saved && document.getElementById('hdrLangText')) document.getElementById('hdrLangText').textContent = saved;
  });
