
(function() {
  function removeEmptySlots() {
    document.querySelectorAll('.cards-grid, .product-grid, .products-grid, #productGrid').forEach(grid => {
      Array.from(grid.children).forEach(item => {
        const hasText = item.textContent && item.textContent.trim().length > 0;
        const hasMedia = item.querySelector('img, svg, button');
        if (!hasText && !hasMedia) item.remove();
      });
    });
  }
  document.addEventListener('DOMContentLoaded', removeEmptySlots);
  setTimeout(removeEmptySlots, 600);
  setTimeout(removeEmptySlots, 1800);
})();

window.toast = (m) => { const el = document.getElementById('toast'); el.textContent = m; el.style.display = 'block'; setTimeout(() => el.style.display = 'none', 2400); };
