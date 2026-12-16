(function() {
  const st = document.createElement('style');
  st.id = 'sm-header-exact-fit';
  st.textContent = `
    html, body { max-width: 100vw !important; overflow-x: hidden !important; margin: 0 !important; }
    header, nav, #mainHeader, .header-bar {
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 100vw !important;
      padding: 6px 14px !important;
      margin: 0 !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 6px !important;
      overflow: visible !important;
    }
    header > div, nav > div {
      box-sizing: border-box !important;
      max-width: 100% !important;
      min-width: 0 !important;
      flex-wrap: wrap !important;
      padding-left: 4px !important;
      padding-right: 4px !important;
    }
  `;
  document.head.appendChild(st);
})();
