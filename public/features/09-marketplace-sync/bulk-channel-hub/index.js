(function() {
  const platforms = [
    { id: 'amazon', name: 'Amazon Seller Central', url: 'https://sellercentral.amazon.in/' },
    { id: 'meesho', name: 'Meesho Supplier', url: 'https://supplier.meesho.com/' },
    { id: 'flipkart', name: 'Flipkart Seller', url: 'https://seller.flipkart.com/' },
    { id: 'indiamart', name: 'IndiaMART Seller', url: 'https://seller.indiamart.com/' }
  ];
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const toast = message => typeof window.toast === 'function' ? window.toast(message) : window.alert(message);

  const style = document.createElement('style');
  style.textContent = `
    .sm-channel-modal { position:fixed; inset:0; z-index:10080; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.45); }
    .sm-channel-modal.open { display:flex; }
    .sm-channel-dialog { width:min(1080px,100%); max-height:94vh; overflow:auto; padding:14px; border:1px solid #bbf7d0; border-radius:14px; background:#fff; color:#166534; box-shadow:0 12px 36px rgba(22,101,52,.2); }
    .sm-channel-head,.sm-channel-tabs,.sm-channel-actions { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
    .sm-channel-dialog button,.sm-channel-dialog input,.sm-channel-dialog select,.sm-channel-dialog textarea { border:1px solid #bbf7d0; border-radius:8px; padding:8px; background:#fff; color:#166534; font:inherit; }
    .sm-channel-dialog button { cursor:pointer; font-weight:800; }
    .sm-channel-dialog button.primary { background:#166534; color:#fff; }
    .sm-channel-tabs { justify-content:flex-start; margin:12px 0; border-bottom:1px solid #dcfce7; }
    .sm-channel-tabs button.active { background:#166534; color:#fff; }
    .sm-channel-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:10px; }
    .sm-channel-card { padding:12px; border:1px solid #bbf7d0; border-radius:10px; background:#f0fdf4; }
    .sm-channel-status { display:inline-block; padding:3px 7px; border-radius:999px; background:#dcfce7; font-size:.72rem; font-weight:800; }
    .sm-bulk-tools { display:flex; gap:8px; flex-wrap:wrap; margin:8px 0; }
    .sm-bulk-table-wrap { max-height:52vh; overflow:auto; border:1px solid #dcfce7; border-radius:8px; }
    .sm-bulk-table { width:100%; min-width:1050px; border-collapse:collapse; font-size:.78rem; }
    .sm-bulk-table th,.sm-bulk-table td { padding:5px; border-bottom:1px solid #dcfce7; text-align:left; }
    .sm-bulk-table input { width:100%; min-width:80px; box-sizing:border-box; }
    .sm-bulk-table input[data-row-image] { min-width:125px; }
    .sm-bulk-note { color:#4b6b56; font-size:.78rem; }
  `;
  document.head.appendChild(style);

  const columns = [
    ['title', 'Title'], ['sku', 'SKU'], ['category', 'Category'], ['price', 'Price'],
    ['mrp', 'MRP'], ['stock', 'Stock'], ['hsn', 'HSN'], ['gst', 'GST%'],
    ['colorSize', 'Color/Size'], ['description', 'Description'], ['image', 'Image']
  ];
  let rows = [];

  function blankRow() {
    return Object.fromEntries(columns.map(([key]) => [key, '']));
  }
  function parseCsv(text) {
    const result = [];
    let row = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"' && quoted && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = !quoted;
      else if (char === ',' && !quoted) { row.push(field); field = ''; }
      else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && text[i + 1] === '\n') i++;
        row.push(field); result.push(row); row = []; field = '';
      } else field += char;
    }
    if (field || row.length) { row.push(field); result.push(row); }
    const headers = (result.shift() || []).map(value => value.trim().toLowerCase().replace(/[\s_-]/g, ''));
    const aliases = { title: ['title', 'name', 'producttitle'], sku: ['sku', 'sellersku'], category: ['category', 'cat'], price: ['price'], mrp: ['mrp', 'old'], stock: ['stock', 'quantity'], hsn: ['hsn', 'hsncode'], gst: ['gst', 'gst%'], colorsize: ['colorsize', 'color/size', 'color', 'size'], description: ['description', 'desc'], image: ['image', 'imageurl', 'photo'] };
    return result.filter(line => line.some(value => value.trim())).map(line => {
      const item = blankRow();
      columns.forEach(([key]) => {
        const header = Object.keys(aliases).find(alias => alias === key.toLowerCase()) || key.toLowerCase();
        const index = headers.findIndex(value => aliases[header].includes(value));
        if (index >= 0) item[key] = line[index] || '';
      });
      return item;
    });
  }
  function csvEscape(value) {
    const text = String(value == null ? '' : value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }
  function downloadCsv(platform) {
    const headersByPlatform = {
      amazon: ['item_name', 'seller_sku', 'feed_product_type', 'standard_price', 'list_price', 'quantity', 'product_description', 'main_image_url', 'color_size', 'hsn', 'gst'],
      meesho: ['Product Name', 'SKU', 'Category', 'Selling Price', 'MRP', 'Inventory', 'Description', 'Image URL', 'Color/Size', 'HSN', 'GST%'],
      flipkart: ['title', 'seller_sku', 'category', 'selling_price', 'mrp', 'stock', 'description', 'image_url', 'color_size', 'hsn', 'gst'],
      indiamart: ['Product', 'Product Code', 'Category', 'Price', 'MRP', 'Available Quantity', 'Description', 'Image URL', 'Color/Size', 'HSN', 'GST']
    };
    const order = ['title', 'sku', 'category', 'price', 'mrp', 'stock', 'description', 'image', 'colorSize', 'hsn', 'gst'];
    const headers = headersByPlatform[platform];
    const lines = [headers, ...rows.map(item => order.map(key => item[key] || ''))]
      .map(line => line.map(csvEscape).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', lines], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${platform}-products.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast(`${platform[0].toUpperCase()}${platform.slice(1)} CSV तैयार है।`);
  }
  function renderRows(tableBody) {
    tableBody.innerHTML = rows.map((item, index) => `<tr data-bulk-row="${index}">
      ${columns.map(([key, label]) => `<td><input data-row-field="${key}" aria-label="${label}" value="${esc(item[key])}" ${key === 'image' ? 'placeholder="Image URL"' : ''}>${key === 'image' ? `<input type="file" data-row-image-file accept="image/*" aria-label="Upload product image"><small data-image-size></small>` : ''}</td>`).join('')}
      <td><button type="button" data-remove-row="${index}" aria-label="Remove row">✕</button></td>
    </tr>`).join('');
  }
  function ensureModal() {
    let modal = document.getElementById('sm-channel-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-channel-modal';
      modal.className = 'sm-channel-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    return modal;
  }
  function open() {
    const modal = ensureModal();
    const customPlatforms = JSON.parse(localStorage.getItem('self_marketplace_custom_platforms') || '[]');
    if (!rows.length) rows = [blankRow()];
    modal.innerHTML = `<section class="sm-channel-dialog">
      <header class="sm-channel-head"><h2>बल्क अपलोड / चैनल सिंक</h2><button type="button" data-channel-close aria-label="बंद करें">✕</button></header>
      <nav class="sm-channel-tabs" role="tablist"><button type="button" class="active" data-channel-tab="platforms" role="tab" aria-selected="true">सभी ई-कॉमर्स प्लेटफ़ॉर्म</button><button type="button" data-channel-tab="bulk" role="tab" aria-selected="false">बल्क प्रोडक्ट अपलोड व एक्सपोर्ट</button></nav>
      <section data-channel-panel="platforms"><div class="sm-channel-grid">${[...platforms, ...customPlatforms].map(item => `<article class="sm-channel-card"><h3>${esc(item.name)}</h3><p>स्टोर संदर्भ: <input data-store-reference="${esc(item.id)}" value="${esc(localStorage.getItem(`self_channel_ref_${item.id}`) || '')}" placeholder="स्टोर / seller ID"></p><p><span class="sm-channel-status">लिंक तैयार</span></p><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><button type="button">Seller Dashboard खोलें ↗</button></a></article>`).join('')}</div>
        <div class="sm-bulk-tools"><input data-custom-name placeholder="Custom platform नाम"><input data-custom-url type="url" placeholder="https://seller.example.com"><button type="button" data-add-platform>+ Custom platform URL जोड़ें</button></div>
        <p class="sm-bulk-note">यह पैनल आधिकारिक Seller Dashboard खोलता है और CSV export करता है; Marketplace अकाउंट में सीधे login या API sync नहीं करता।</p>
      </section>
      <section data-channel-panel="bulk" hidden><div class="sm-bulk-tools">
        <label>CSV अपलोड <input type="file" data-bulk-csv accept=".csv,text/csv"></label>
        <button type="button" data-add-row>+ Row जोड़ें</button><button type="button" data-ai-all>सबके लिए AI डिस्क्रिप्शन भरें</button>
      </div>
      <p class="sm-bulk-note">Image कॉलम में public image URL दें। CSV header: Title, SKU, Category, Price, MRP, Stock, HSN, GST%, Color/Size, Description, Image.</p>
      <div class="sm-bulk-table-wrap"><table class="sm-bulk-table"><thead><tr>${columns.map(([, label]) => `<th>${label}</th>`).join('')}<th></th></tr></thead><tbody data-bulk-rows></tbody></table></div>
      <div class="sm-bulk-tools">${['amazon', 'meesho', 'flipkart', 'indiamart'].map(name => `<button type="button" data-export="${name}">${name[0].toUpperCase()}${name.slice(1)} CSV</button>`).join('')}<button type="button" class="primary" data-self-store>Self Store में सभी जोड़ें</button></div></section>
    </section>`;
    modal.classList.add('open');
    const tbody = modal.querySelector('[data-bulk-rows]');
    renderRows(tbody);
    modal.onclick = async event => {
      const target = event.target;
      if (target === modal || target.closest('[data-channel-close]')) { modal.classList.remove('open'); return; }
      if (target.closest('[data-channel-tab]')) {
        modal.querySelectorAll('[data-channel-tab]').forEach(button => {
          const active = button === target.closest('[data-channel-tab]');
          button.classList.toggle('active', active);
          button.setAttribute('aria-selected', String(active));
        });
        modal.querySelectorAll('[data-channel-panel]').forEach(panel => { panel.hidden = panel.dataset.channelPanel !== target.closest('[data-channel-tab]').dataset.channelTab; });
      }
      const reference = target.closest('[data-store-reference]');
      if (reference) localStorage.setItem(`self_channel_ref_${reference.dataset.storeReference}`, reference.value.trim());
      const remove = target.closest('[data-remove-row]');
      if (remove) { rows.splice(Number(remove.dataset.removeRow), 1); renderRows(tbody); }
      if (target.closest('[data-add-row]')) { rows.push(blankRow()); renderRows(tbody); }
      const exportButton = target.closest('[data-export]');
      if (exportButton) downloadCsv(exportButton.dataset.export);
      if (target.closest('[data-add-platform]')) {
        const name = modal.querySelector('[data-custom-name]').value.trim();
        const urlValue = modal.querySelector('[data-custom-url]').value.trim();
        try {
          const url = new URL(urlValue);
          if (!name || !['https:', 'http:'].includes(url.protocol)) throw new Error('Platform नाम और सही http(s) URL दें।');
          const custom = JSON.parse(localStorage.getItem('self_marketplace_custom_platforms') || '[]');
          custom.push({ id: `custom-${Date.now()}`, name: name.slice(0, 80), url: url.href });
          localStorage.setItem('self_marketplace_custom_platforms', JSON.stringify(custom));
          open();
        } catch (error) { toast(error.message || 'Custom platform सेव नहीं हो सका।'); }
      }
      if (target.closest('[data-ai-all]')) {
        const button = target.closest('[data-ai-all]');
        button.disabled = true;
        try {
          for (const item of rows) {
            if (!item.title.trim() || item.description.trim()) continue;
            const response = await fetch('/api/ai/product-description', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title: item.title, category: item.category, price: item.price, color: item.colorSize, platform: 'marketplace', language: 'Hindi' })
            });
            const data = await response.json();
            if (!response.ok || !data.ok) throw new Error(data.error || 'AI description तैयार नहीं हुआ।');
            item.description = data.description;
          }
          renderRows(tbody);
          toast('सभी खाली descriptions भर दिए गए।');
        } catch (error) { console.error('Bulk AI description generation failed.', error); toast(error.message); }
        finally { button.disabled = false; }
      }
      if (target.closest('[data-self-store]')) addToStore();
    };
    modal.oninput = event => {
      const input = event.target.closest('[data-row-field]');
      if (input) rows[Number(input.closest('[data-bulk-row]').dataset.bulkRow)][input.dataset.rowField] = input.value;
    };
    modal.onchange = event => {
      const referenceInput = event.target.closest('[data-store-reference]');
      if (referenceInput) localStorage.setItem(`self_channel_ref_${referenceInput.dataset.storeReference}`, referenceInput.value.trim());
      const input = event.target.closest('[data-bulk-csv]');
      const csvFile = input && input.files && input.files[0];
      if (csvFile) {
        if (csvFile.size > 2 * 1024 * 1024) { toast('CSV फ़ाइल 2 MB से छोटी चुनें।'); input.value = ''; return; }
        const reader = new FileReader();
        reader.onerror = () => toast('CSV फ़ाइल पढ़ी नहीं जा सकी।');
        reader.onload = () => {
          try {
            const parsed = parseCsv(String(reader.result || ''));
            if (!parsed.length) throw new Error('CSV में पढ़ने योग्य product row नहीं है।');
            rows = parsed;
            renderRows(tbody);
          } catch (error) { toast(error.message); }
        };
        reader.readAsText(csvFile);
        return;
      }
      const imageInput = event.target.closest('[data-row-image-file]');
      if (imageInput && imageInput.files && imageInput.files[0]) {
        const fileToCompress = imageInput.files[0];
        window.SMImageOptimizer.optimizeFile(fileToCompress, { maxDimension: 800 }).then(optimized => {
          const row = imageInput.closest('[data-bulk-row]');
          const imageField = row.querySelector('[data-row-field="image"]');
          const sizeBadge = row.querySelector('[data-image-size]');
          const index = Number(row.dataset.bulkRow);
          rows[index].image = optimized.dataUrl;
          imageField.value = optimized.dataUrl;
          imageField.title = `पहले: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → अब: ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)}`;
          sizeBadge.textContent = `पहले: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → अब: ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`;
          toast(`Image compress हुई: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`);
        }).catch(error => {
          console.error('Unable to optimize bulk product image.', error);
          toast(error.message);
        });
      }
    };
  }
  function addToStore() {
    const validRows = rows.filter(item => item.title.trim() && Number(item.price) > 0);
    if (!validRows.length) { toast('कम-से-कम एक product title और सही price भरें।'); return; }
    try {
      const saved = JSON.parse(localStorage.getItem('self_marketplace_products') || '[]');
      if (!Array.isArray(saved)) throw new Error('Stored product catalog is invalid.');
      const seller = localStorage.getItem('self_user_name') || 'Seller';
      const additions = validRows.map((item, index) => ({
        id: Date.now() + index, title: item.title.trim(), seller, cat: item.category || 'Services & Kirana',
        price: Number(item.price), old: Number(item.mrp) || Number(item.price), stock: item.stock,
        sku: item.sku, hsn: item.hsn, gst: item.gst, colorSize: item.colorSize, description: item.description,
        icon: '📦', image: item.image, images: { front: item.image }, bg: '#dcfce7',
        storeSlug: localStorage.getItem('self_store_slug') || (window.SMStoreSlugify && window.SMStoreSlugify(seller)) || ''
      }));
      if (typeof window.SMAddProducts === 'function') {
        if (!window.SMAddProducts(additions)) throw new Error('प्रोडक्ट कैटलॉग सेव नहीं हो सका।');
      } else {
        localStorage.setItem('self_marketplace_products', JSON.stringify([...additions, ...saved]));
      }
      toast(`${additions.length} product Self Store में जोड़ दिए गए।`);
    } catch (error) { console.error('Unable to add bulk products to Self Store.', error); toast('Products सेव नहीं हुए; storage space जाँचें।'); }
  }

  window.SMBulkChannelHub = { open };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['09-marketplace-sync_bulk-channel-hub'] = { active: true, init() {}, open };
})();
