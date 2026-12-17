(function() {
  const styleText = `
    #self-dashboard-mount { width:calc(100% - var(--content-gutter) - var(--content-gutter)); max-width:calc(100% - var(--content-gutter) - var(--content-gutter)); margin:0 var(--content-gutter); color:#166534; }
    .sm-dashboard { padding:8px 0 10px; }
    .sm-dash-toolbar { display:flex; flex-wrap:nowrap; overflow-x:auto; align-items:center; gap:8px; padding:8px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; scrollbar-width:thin; }
    .sm-dash-badge { flex:0 0 auto; background:#166534; color:#fff; border-radius:999px; padding:8px 12px; font-weight:900; white-space:nowrap; }
    .sm-dash-button { flex:0 0 auto; border:1px solid #bbf7d0; border-radius:999px; padding:8px 11px; background:#fff; color:#166534; font-size:.8rem; font-weight:800; white-space:nowrap; cursor:pointer; }
    .sm-dash-button:hover, .sm-dash-button:focus-visible { background:#dcfce7; outline-color:#166534; }
    .sm-dash-button.primary { background:#166534; border-color:#166534; color:#fff; }
    .sm-dash-toolbar-end { display:flex; flex:0 0 auto; gap:8px; margin-left:auto; }
    .sm-dash-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px; margin-top:10px; }
    .sm-dash-card { min-width:0; padding:12px; background:#fff; color:#166534; border:1px solid #bbf7d0; border-radius:12px; box-shadow:0 3px 10px rgba(22,101,52,.06); }
    .sm-dash-card h3 { margin:0 0 8px; color:#166534; font-size:.98rem; }
    .sm-dash-card p { margin:0 0 8px; color:#4b6b56; font-size:.8rem; }
    .sm-dash-field { display:block; width:100%; margin:5px 0 8px; border:1px solid #bbf7d0; border-radius:7px; padding:8px; color:#166534; background:#fff; }
    .sm-dash-fields-row { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
    .sm-dash-submit { width:100%; border:0; border-radius:8px; padding:9px 11px; background:#166534; color:#fff; font-weight:900; cursor:pointer; }
    .sm-dash-chip-list { display:flex; flex-wrap:wrap; gap:5px; margin:4px 0 7px; }
    .sm-dash-chip { border:1px solid #bbf7d0; border-radius:999px; padding:4px 8px; background:#dcfce7; color:#166534; font-size:.73rem; font-weight:700; cursor:pointer; }
    .sm-dash-card .sm-kyc-card { height:100%; }
  `;
  if (!document.getElementById('sm-dashboard-styles')) {
    const style = document.createElement('style');
    style.id = 'sm-dashboard-styles';
    style.textContent = styleText;
    document.head.appendChild(style);
  }

  const categories = [
    'राइडर / डिलीवरी', 'डॉक्टर / एम्बुलेंस', 'मैकेनिक / मिस्त्री',
    'पंडित जी / पूजा-पाठ', 'इलेक्ट्रीशियन / प्लंबर', 'अन्य सेवा'
  ];
  const esc = value => String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const toast = message => typeof window.toast === 'function' ? window.toast(message) : window.alert(message);
  function cardMarkup() {
    return `<section class="sm-dashboard" id="smUserDashboardPanel">
      <div class="sm-dash-toolbar" aria-label="डैशबोर्ड कार्रवाई">
        <span class="sm-dash-badge" data-active-user></span>
        <button type="button" class="sm-dash-button primary" data-action="profile">मेरी प्रोफ़ाइल व डॉक्यूमेंट्स</button>
        <button type="button" class="sm-dash-button" data-action="live-geo-ai">लाइव लोकेशन व AI सहायक</button>
        <button type="button" class="sm-dash-button" data-action="product">+ प्रोडक्ट जोड़ें</button>
        <button type="button" class="sm-dash-button" data-action="gst">GST बिलिंग व खाता</button>
        <button type="button" class="sm-dash-button" data-action="bg-remover">बैकग्राउंड हटाएं (BG Remove)</button>
        <button type="button" class="sm-dash-button" data-action="virtual-tryon">ड्रेस ट्राई-ऑन (पहनकर देखें)</button>
        <button type="button" class="sm-dash-button" data-action="rider">राइडर बुलाएं (2–4 km डिस्पैच)</button>
        <button type="button" class="sm-dash-button" data-action="demand">मांग भेजें (सेवा बुलाएं)</button>
        <button type="button" class="sm-dash-button" data-action="store">1-क्लिक वेबसाइट (/shop)</button>
        <button type="button" class="sm-dash-button" data-action="chat">चैट व पैकिंग वीडियो</button>
        <button type="button" class="sm-dash-button" data-action="privacy">DPDP सुरक्षा वॉल्ट</button>
        <button type="button" class="sm-dash-button" data-action="pandit">पंडित जी व पूजा-पाठ</button>
        <span class="sm-dash-toolbar-end">
          <button type="button" class="sm-dash-button" data-action="role">रोल बदलें</button>
          <button type="button" class="sm-dash-button" data-action="logout">लॉग आउट</button>
        </span>
      </div>
      <div class="sm-dash-grid">
        <div id="sm-profile-card"></div>
        <article class="sm-dash-card" id="sm-add-product-card">
          <h3>प्रोडक्ट जोड़ें (Add Product)</h3>
          <form data-form="product">
            <input class="sm-dash-field" name="name" required placeholder="प्रोडक्ट का नाम">
            <div class="sm-dash-fields-row">
              <input class="sm-dash-field" name="price" type="number" min="1" step="0.01" required placeholder="कीमत (₹)">
              <input class="sm-dash-field" name="stock" required placeholder="स्टॉक / यूनिट">
            </div>
            <label class="sm-dash-field">प्रोडक्ट फ़ोटो <input type="file" name="image" accept="image/*" data-product-image></label>
            <img data-product-preview alt="Product image preview" hidden style="width:100%;height:100px;object-fit:contain;border-radius:7px;margin-bottom:7px">
            <button type="button" class="sm-dash-submit" data-action="bg-remove-product">बैकग्राउंड हटाएं (BG Remove)</button>
            <select class="sm-dash-field" name="category" required>
              <option value="">कैटेगरी चुनें</option><option>Mobiles &amp; Tech</option><option>Fashion &amp; Rental</option><option>Services &amp; Kirana</option>
            </select>
            <button class="sm-dash-submit" type="submit">प्रोडक्ट जोड़ें</button>
          </form>
        </article>
        <article class="sm-dash-card">
          <h3>GST बिलिंग व खाता</h3>
          <p data-gst-summary>GST बिल बनाएं और बिक्री / खाता सारांश देखें।</p>
          <button type="button" class="sm-dash-submit" data-action="gst">GST बिल बनाएं / खाता देखें</button>
        </article>
        <article class="sm-dash-card" id="sm-demand-card">
          <h3>मांग भेजें — आपको किसकी ज़रूरत है?</h3>
          <div class="sm-dash-chip-list">${categories.map(category => `<button type="button" class="sm-dash-chip" data-demand-chip="${esc(category)}">${esc(category)}</button>`).join('')}</div>
          <form data-form="demand">
            <select class="sm-dash-field" name="category" aria-label="सेवा चुनें">${categories.map(category => `<option>${esc(category)}</option>`).join('')}</select>
            <input class="sm-dash-field" name="description" required placeholder="अपनी ज़रूरत लिखें (जैसे: बुखार के लिए डॉक्टर या गाड़ी के लिए मैकेनिक)...">
            <button class="sm-dash-submit" type="submit">मांग भेजें</button>
          </form>
        </article>
        <article class="sm-dash-card">
          <h3>लाइव घड़ी वाली सेल लगाएं (2h/1d/4d)</h3>
          <form data-form="sale">
            <input class="sm-dash-field" type="text" id="sProdName" placeholder="प्रोडक्ट का नाम" required>
            <div class="sm-dash-fields-row">
              <input class="sm-dash-field" type="number" id="sProdPrice" placeholder="सेल कीमत ₹" min="1" required>
              <input class="sm-dash-field" type="number" id="sProdOld" placeholder="असली MRP ₹" min="1">
            </div>
            <select class="sm-dash-field" id="sProdDur"><option value="7200">2 घंटे</option><option value="86400">1 दिन</option><option value="345600">4 दिन</option></select>
            <button class="sm-dash-submit" type="submit">सेल शुरू करें</button>
          </form>
        </article>
        <article class="sm-dash-card">
          <h3>निःशुल्क ऑफर पट्टी में प्रचार भेजें</h3>
          <form data-form="offer">
            <input class="sm-dash-field" type="text" id="freeOfferInput" placeholder="अपना ऑफर लिखें" required>
            <button class="sm-dash-submit" type="submit">ऑफर प्रकाशित करें</button>
          </form>
        </article>
        <article class="sm-dash-card">
          <h3>दुकान का सीधा वेब लिंक व QR कोड</h3>
          <p>दुकान का लिंक और QR बनाएं।</p>
          <form data-form="qr">
            <input class="sm-dash-field" type="text" id="shopSlugInp" placeholder="दुकान का नाम">
            <button class="sm-dash-submit" type="submit">वेबसाइट / QR बनाएं</button>
          </form>
        </article>
      </div>
    </section>`;
  }
  function render(userName, role) {
    const mount = document.getElementById('self-dashboard-mount');
    if (!mount) throw new Error('Dashboard mount point not found.');
    const isLoggedIn = localStorage.getItem('self_logged_in') === '1' && !!localStorage.getItem('self_user_name');
    if (!isLoggedIn) {
      mount.style.display = 'none';
      mount.innerHTML = '';
      if (window.SMGeoAI) window.SMGeoAI.setAuthenticated(false);
      return;
    }
    const name = userName || localStorage.getItem('self_user_name') || 'यूज़र';
    const activeRole = role || localStorage.getItem('self_active_role') || 'ग्राहक';
    mount.innerHTML = cardMarkup();
    mount.style.display = 'block';
    mount.querySelector('[data-active-user]').textContent = `${name} • ${activeRole}`;
    if (window.SMGeoAI) window.SMGeoAI.setAuthenticated(true);
    const profileCard = mount.querySelector('#sm-profile-card');
    if (window.SelfProfileKyc) profileCard.innerHTML = window.SelfProfileKyc.renderCard();
    bindEvents(mount);
    refreshGstSummary(mount);
  }
  function bindEvents(mount) {
    if (mount.dataset.bound === '1') return;
    mount.dataset.bound = '1';
    mount.addEventListener('click', event => {
      const action = event.target.closest('[data-action]');
      const chip = event.target.closest('[data-demand-chip]');
      const profileOpen = event.target.closest('[data-profile-open]');
      if (profileOpen) {
        if (window.SelfProfileKyc) window.SelfProfileKyc.openModal();
        return;
      }
      if (chip) {
        const select = mount.querySelector('[data-form="demand"] [name="category"]');
        select.value = chip.dataset.demandChip;
        mount.querySelector('[data-form="demand"] [name="description"]').focus();
        return;
      }
      if (!action) return;
      switch (action.dataset.action) {
        case 'profile': if (window.SelfProfileKyc) window.SelfProfileKyc.openModal(); break;
        case 'live-geo-ai': if (window.SMGeoAI) window.SMGeoAI.open(); else toast('लाइव लोकेशन मॉड्यूल लोड हो रहा है।'); break;
        case 'product': mount.querySelector('#sm-add-product-card').scrollIntoView({ behavior: 'smooth', block: 'center' }); mount.querySelector('[data-form="product"] [name="name"]').focus(); break;
        case 'gst': if (window.SMGstBilling) window.SMGstBilling.open(); else toast('GST बिलिंग मॉड्यूल लोड नहीं हुआ।'); break;
        case 'bg-remover':
          if (window.SMBgRemover) window.SMBgRemover.open();
          else toast('BG Remove मॉड्यूल लोड नहीं हुआ।');
          break;
        case 'bg-remove-product': {
          const form = action.closest('form[data-form="product"]');
          if (!form || !window.SMBgRemover) {
            toast('BG Remove मॉड्यूल लोड नहीं हुआ।');
            break;
          }
          const input = form.querySelector('[data-product-image]');
          const file = input.files && input.files[0];
          window.SMBgRemover.open({
            file,
            onUse: dataUrl => {
              form.dataset.productImage = dataUrl;
              const preview = form.querySelector('[data-product-preview]');
              preview.src = dataUrl;
              preview.hidden = false;
              input.value = '';
            }
          });
          break;
        }
        case 'virtual-tryon':
          if (window.SMVirtualTryon) window.SMVirtualTryon.open();
          else toast('Virtual Try-On मॉड्यूल लोड नहीं हुआ।');
          break;
        case 'rider': if (window.SMRapidoDispatch) window.SMRapidoDispatch.open(); else toast('डिस्पैच मॉड्यूल लोड नहीं हुआ।'); break;
        case 'demand': mount.querySelector('#sm-demand-card').scrollIntoView({ behavior: 'smooth', block: 'center' }); mount.querySelector('[data-form="demand"] [name="description"]').focus(); break;
        case 'pandit':
          mount.querySelector('[data-form="demand"] [name="category"]').value = 'पंडित जी / पूजा-पाठ';
          mount.querySelector('#sm-demand-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
          mount.querySelector('[data-form="demand"] [name="description"]').focus();
          break;
        case 'store':
          if (window.generateSellerQr) window.generateSellerQr();
          else toast('वेबसाइट / QR मॉड्यूल उपलब्ध नहीं है।');
          break;
        case 'chat': if (!window.SelfCore.openModal('modChatComm')) toast('चैट मॉड्यूल अभी उपलब्ध नहीं है।'); break;
        case 'privacy': if (!window.SelfCore.openModal('modPrivacyVault')) toast('DPDP मॉड्यूल अभी उपलब्ध नहीं है।'); break;
        case 'role': if (window.openRoleSwitchOnly) window.openRoleSwitchOnly(); else toast('रोल चयन उपलब्ध नहीं है।'); break;
        case 'logout': if (window.smFullLogoutAll) window.smFullLogoutAll(); break;
      }
    });
    mount.addEventListener('submit', event => {
      const form = event.target.closest('form[data-form]');
      if (!form) return;
      event.preventDefault();
      switch (form.dataset.form) {
        case 'product': addProduct(form); break;
        case 'demand': submitDemand(form); break;
        case 'sale': if (window.sellerLaunchSale) window.sellerLaunchSale(); break;
        case 'offer': if (window.publishFreeOffer) window.publishFreeOffer(); break;
        case 'qr': if (window.generateSellerQr) window.generateSellerQr(); break;
      }
    });
    mount.addEventListener('change', event => {
      const input = event.target.closest('[data-product-image]');
      if (!input || !input.files || !input.files[0]) return;
      const file = input.files[0];
      if (!file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) {
        toast('12 MB से छोटी image फ़ाइल चुनें।');
        input.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => toast('प्रोडक्ट फ़ोटो पढ़ी नहीं जा सकी।');
      reader.onload = () => {
        const form = input.closest('form');
        form.dataset.productImage = String(reader.result);
        const preview = form.querySelector('[data-product-preview]');
        preview.src = form.dataset.productImage;
        preview.hidden = false;
      };
      reader.readAsDataURL(file);
    });
    document.addEventListener('self-profile-updated', () => {
      const card = mount.querySelector('#sm-profile-card');
      if (card && window.SelfProfileKyc) card.innerHTML = window.SelfProfileKyc.renderCard();
    });
    document.addEventListener('self-gst-updated', () => refreshGstSummary(mount));
  }
  function addProduct(form) {
    const values = new FormData(form);
    const name = String(values.get('name') || '').trim();
    const price = Number(values.get('price'));
    const stock = String(values.get('stock') || '').trim();
    const category = String(values.get('category') || '').trim();
    if (!name || !Number.isFinite(price) || price <= 0 || !stock || !category) {
      toast('प्रोडक्ट की जानकारी सही तरह भरें।');
      return;
    }
    if (typeof products === 'undefined' || !Array.isArray(products)) {
      toast('प्रोडक्ट सूची उपलब्ध नहीं है।');
      return;
    }
    products.unshift({ id: Date.now(), title: name, seller: localStorage.getItem('self_user_name') || 'Seller', price, old: price, stock, cat: category, icon: '📦', image: form.dataset.productImage || '', bg: '#dcfce7' });
    if (typeof renderTop8 === 'function') renderTop8();
    if (typeof renderAllRows === 'function') renderAllRows();
    form.reset();
    form.dataset.productImage = '';
    const preview = form.querySelector('[data-product-preview]');
    if (preview) {
      preview.removeAttribute('src');
      preview.hidden = true;
    }
    toast('प्रोडक्ट जोड़ा गया।');
  }
  function submitDemand(form) {
    const category = form.querySelector('[name="category"]').value;
    const description = form.querySelector('[name="description"]').value.trim();
    if (!window.SMUniversalDemand || !window.SMUniversalDemand.submit({ category, description })) return;
    form.reset();
  }
  function refreshGstSummary(mount) {
    const target = mount.querySelector('[data-gst-summary]');
    if (!target || !window.SMGstBilling) return;
    const summary = window.SMGstBilling.summary();
    target.textContent = `${summary.count} बिल • कुल बिक्री ₹${summary.total.toLocaleString('en-IN')}`;
  }

  window.showSelfDashboard = render;
  const mount = document.getElementById('self-dashboard-mount');
  if (mount) bindEvents(mount);
  if (localStorage.getItem('self_logged_in') === '1' && localStorage.getItem('self_user_name')) render();
})();
