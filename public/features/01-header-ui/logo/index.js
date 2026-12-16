(function() {
  const st = document.createElement('style');
  st.id = 'sm-header-logo-guard';
  st.textContent = `
    html, body { max-width: 100vw !important; overflow-x: hidden !important; }
    header, nav, #mainHeader {
      box-sizing: border-box !important; width: 100% !important; max-width: 100vw !important;
      padding: 6px 12px !important; display: flex !important; flex-wrap: wrap !important;
      align-items: center !important; justify-content: space-between !important; gap: 6px !important;
    }
    header > div, nav > div { max-width: 100% !important; min-width: 0 !important; flex-wrap: wrap !important; }
  `;
  document.head.appendChild(st);
})();
