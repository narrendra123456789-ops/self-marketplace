    const catList = ['Mobiles & Tech', 'Fashion & Rental', 'Services & Kirana'];

    function formatClock(endMs) {
      const s = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      const p = (n) => String(n).padStart(2, '0');
      return d > 0 ? `${d}d ${p(h)}:${p(m)}:${p(sec)}` : `${p(h)}:${p(m)}:${p(sec)}`;
    }
    function rotateArr(arr, off, count) {
      if (arr.length <= count) return arr;
      const res = [];
      for (let i = 0; i < count; i++) res.push(arr[(off + i) % arr.length]);
      return res;
    }

    function renderCatChips() {
      document.getElementById('catChipsRow').innerHTML = ['All', ...catList]
        .map((c) => `<button class="c-chip ${activeCat === c ? 'active' : ''}" onclick="selectCat('${c}')">${c}</button>`).join('');
    }
    window.toggleCatDrawer = () => document.getElementById('catDrawer').classList.toggle('open');
    window.selectCat = (c) => { activeCat = c; if (c !== 'All') expandedCats[c] = true; renderCatChips(); renderAllRows(); document.getElementById('catDrawer').classList.remove('open'); };
    window.resetHome = () => { activeCat = 'All'; expandedCats = {}; showView('market'); renderCatChips(); renderAllRows(); };

    // Top 8 Zero-Gap Sale Row
    function renderTop8() {
      const sales = products.filter((x) => x.isSale);
      const eight = rotateArr(sales, slideTick, 8);
      document.getElementById('top8SaleRow').innerHTML = eight.map((it) => `
        <div class="zg-card" data-product-id="${it.id}" onclick="openZoom(${it.id})">
          <div>
            <div class="zg-thumb" style="background:${it.bg};">
              <span class="zg-disc">${it.disc}</span>
              ${it.image ? `<img src="${escapeHtml(it.image)}" alt="" style="width:100%;height:100%;object-fit:contain;">` : `<span>${it.icon}</span>`}
              <span class="clock-pill" data-end="${it.endsAt}">⏱️ ${formatClock(it.endsAt)}</span>
            </div>
            <div class="zg-title">${escapeHtml(it.title)}</div>
            <div class="zg-sub">🏪 ${escapeHtml(it.seller)}</div>
          </div>
          <div>
            <div class="zg-price-line"><span class="zg-now">₹${it.price.toLocaleString('en-IN')}</span><span class="zg-old">₹${it.old}</span></div>
            <div class="zg-btns" onclick="event.stopPropagation()">
              
              <button class="mini-buy" onclick="directCall(${escapeHtml(JSON.stringify(it.title))},${escapeHtml(JSON.stringify(it.seller))})" class="sm-red-buy-icon" style="width:100%;background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border:none;border-radius:8px;padding:7px 10px;font-weight:800;font-size:0.82rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">🛒 Buy</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    // Category Rows (8 Zero-Gap Items Each)
    function renderAllRows() {
      const q = document.getElementById('searchInp').value.trim().toLowerCase();
      const list = activeCat === 'All' ? catList : [activeCat];
      document.getElementById('categoryRowsWrap').innerHTML = list.map((c) => {
        const items = products.filter((p) => p.cat === c && (!q || p.title.toLowerCase().includes(q) || p.seller.toLowerCase().includes(q)));
        if (!items.length) return '';
        const isAll = !!expandedCats[c] || activeCat !== 'All';
        const shown = isAll ? items : rotateArr(items, slideTick, 8);
        return `
          <div class="row-strip-bar">
            <span>${c}</span>
            <button class="btn-all-mini" onclick="toggleCatAll('${c}')">${isAll ? 'स्लाइडर ↑' : 'All (' + items.length + ') →'}</button>
          </div>
          <div class="zero-gap-grid">
            ${shown.map((it) => `
              <div class="zg-card" data-product-id="${it.id}" onclick="openZoom(${it.id})">
                <div>
                  <div class="zg-thumb" style="background:${it.bg};">
                    <span class="zg-disc">${it.disc}</span>
                    ${it.image ? `<img src="${escapeHtml(it.image)}" alt="" style="width:100%;height:100%;object-fit:contain;">` : `<span>${it.icon}</span>`}
                  </div>
                  <div class="zg-title">${escapeHtml(it.title)}</div>
                  <div class="zg-sub">${escapeHtml(it.seller)}</div>
                </div>
                <div>
                  <div class="zg-price-line"><span class="zg-now">${it.price === 0 ? 'निःशुल्क' : '₹' + it.price.toLocaleString('en-IN')}</span><span class="zg-old">₹${it.old}</span></div>
                  <div class="zg-btns" onclick="event.stopPropagation()">
                    
                    <button class="mini-buy" onclick="directCall(${escapeHtml(JSON.stringify(it.title))},${escapeHtml(JSON.stringify(it.seller))})" class="sm-red-buy-icon" style="width:100%;background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border:none;border-radius:8px;padding:7px 10px;font-weight:800;font-size:0.82rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;">🛒 Buy</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }).join('');
    }
    window.toggleCatAll = (c) => { expandedCats[c] = !expandedCats[c]; renderAllRows(); };

    // Live 1s Clock & 4.5s Dual Banner + 8-Card Auto-Sliders
    setInterval(() => {
      document.querySelectorAll('.clock-pill').forEach((el) => { el.textContent = '⏱️ ' + formatClock(Number(el.dataset.end)); });
    }, 1000);

    let bTurn = 0;
    setInterval(() => {
      bTurn = 1 - bTurn;
      document.getElementById('leftBanner').style.background = bTurn === 0
        ? 'linear-gradient(120deg, #1e1b4b 0%, #3730a3 55%, #be185d 100%)'
        : 'linear-gradient(120deg, #7e22ce 0%, #be185d 55%, #ea580c 100%)';
      document.getElementById('lTitle').textContent = bTurn === 0
        ? 'भारत का अपना सीधा सुपर-बाज़ार — 0% कमीशन!'
        : '40% - 50% महा-बचत ऑफ़र — सीधे दुकानदार से जुड़ें!';

      document.getElementById('rightBanner').style.background = bTurn === 0
        ? 'linear-gradient(120deg, #065f46 0%, #0d9488 55%, #0284c7 100%)'
        : 'linear-gradient(120deg, #065f46 0%, #1d4ed8 55%, #0d9488 100%)';
      document.getElementById('rTitle').textContent = bTurn === 0
        ? 'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!'
        : 'बोलकर खोजें (🎙️) या आवाज़ में सुनें (🔊) — तुरंत पासपोर्ट फोटो शीट!';

      slideTick++;
      renderTop8();
      renderAllRows();
    }, 4500);

