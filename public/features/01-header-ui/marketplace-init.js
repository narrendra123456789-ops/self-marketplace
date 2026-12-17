    renderCatChips();
    renderTop8();
    renderAllRows();
    window.addEventListener('load', () => {
      const requestedProductId = Number(new URLSearchParams(location.search).get('product'));
      if (Number.isFinite(requestedProductId) && requestedProductId > 0) {
        window.setTimeout(() => window.openZoom(requestedProductId), 250);
      }
    }, { once: true });
