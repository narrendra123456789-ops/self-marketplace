// Module 2: Product Grid Component (public/components/product-grid.js)
// Fills empty spaces on the right and ensures clean red 🛒 Buy buttons on cards.
module.exports = {
  renderCard: function(it) {
    return `
      <div class="zg-card" onclick="openZoom(${it.id})">
        <div>
          <div class="zg-thumb" style="background:${it.bg || '#f8fafc'};">
            ${it.disc ? `<span class="zg-disc">${it.disc}</span>` : ''}
            <span>${it.icon || '📦'}</span>
            ${it.endsAt ? `<span class="clock-pill" data-end="${it.endsAt}">⏱️ 00:00:00</span>` : ''}
          </div>
          <div class="zg-title">${it.title}</div>
          <div class="zg-sub">🏪 ${it.seller || 'Self Partner'}</div>
        </div>
        <div>
          <div class="zg-price-line">
            <span class="zg-now">${it.price === 0 ? 'निःशुल्क' : '₹' + Number(it.price).toLocaleString('en-IN')}</span>
            ${it.old ? `<span class="zg-old">₹${Number(it.old).toLocaleString('en-IN')}</span>` : ''}
          </div>
          <div class="zg-btns" onclick="event.stopPropagation()">
            <button class="mini-buy" onclick="directCall('${it.title}','${it.seller || 'Partner'}')" style="width:100%;background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border:none;border-radius:6px;padding:5px 8px;font-weight:800;font-size:0.78rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;">🛒 Buy</button>
          </div>
        </div>
      </div>
    `;
  },
  renderGrid: function(items) {
    return `
      <div class="zero-gap-grid">
        ${items.map(it => this.renderCard(it)).join('')}
      </div>
    `;
  }
};
