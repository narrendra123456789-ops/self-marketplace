(function() {
  const st = document.createElement('style');
  st.id = 'sm-header-exact-fit';
  st.textContent = `
    html, body { max-width: 100vw !important; overflow-x: hidden !important; margin: 0 !important; padding: 0 !important; }
    header, nav, #mainHeader, .header-bar, [class*="header" i] {
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 100vw !important;
      padding-left: 10px !important;
      padding-right: 10px !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      zoom: 0.92;
    }
    header > div, nav > div {
      box-sizing: border-box !important;
      max-width: 100% !important;
      min-width: 0 !important;
      padding-left: 4px !important;
      padding-right: 4px !important;
    }
  `;
  document.head.appendChild(st);
})();
