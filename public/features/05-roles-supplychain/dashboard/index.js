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
    .sm-dash-tryon-toggle { display:flex; align-items:center; gap:7px; margin:4px 0 8px; color:#166534; font-size:.78rem; font-weight:700; }
    .sm-dash-tryon-toggle input { accent-color:#166534; }
    .sm-product-angle-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(125px,1fr)); gap:7px; margin:6px 0; }
    .sm-product-angle { padding:7px; border:1px solid #bbf7d0; border-radius:8px; background:#f0fdf4; font-size:.72rem; font-weight:800; }
    .sm-product-angle img { display:block; width:100%; height:76px; margin:5px 0; object-fit:contain; border-radius:6px; background:#fff; }
    .sm-product-angle img[hidden],.sm-product-video-preview[hidden] { display:none; }
    .sm-product-size { display:block; min-height:1em; margin:3px 0; color:#4b6b56; font-size:.68rem; font-weight:600; }
    .sm-product-video-preview { display:block; width:100%; max-height:220px; margin:6px 0; background:#000; border-radius:8px; }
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
        <button type="button" class="sm-dash-button" data-action="channel-hub">बल्क अपलोड / चैनल सिंक</button>
        <button type="button" class="sm-dash-button" data-action="gst">GST बिलिंग व खाता</button>
        <button type="button" class="sm-dash-button" data-action="bg-remover">बैकग्राउंड हटाएं (BG Remove)</button>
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
              <input class="sm-dash-field" name="sku" placeholder="SKU">
              <input class="sm-dash-field" name="category" required placeholder="कैटेगरी">
            </div>
            <div class="sm-dash-fields-row">
              <input class="sm-dash-field" name="price" type="number" min="1" step="0.01" required placeholder="कीमत (₹)">
              <input class="sm-dash-field" name="mrp" type="number" min="1" step="0.01" placeholder="MRP (₹)">
            </div>
            <div class="sm-dash-fields-row">
              <input class="sm-dash-field" name="stock" required placeholder="स्टॉक / यूनिट">
              <input class="sm-dash-field" name="hsn" placeholder="HSN / GST%">
            </div>
            <input class="sm-dash-field" name="colorSize" placeholder="Color / Size">
            <strong>प्रोडक्ट की 5 तस्वीरें</strong>
            <div class="sm-product-angle-grid">
              ${[['front', 'फ्रंट साइड इमेज (आगे से) *'], ['back', 'बैक साइड इमेज (पीछे से)'], ['left', 'लेफ्ट साइड इमेज (बाएँ से)'], ['right', 'राइट साइड इमेज (दाएँ से)'], ['detail', 'क्लोज़-अप / डिटेल इमेज']].map(([key, label]) => `
                <div class="sm-product-angle"><label>${label}<input type="file" accept="image/*" data-product-angle="${key}"></label>
                  <img data-angle-preview="${key}" alt="${label}" hidden><span class="sm-product-size" data-angle-size="${key}"></span>
                  <button type="button" class="sm-dash-chip" data-action="bg-remove-product" data-bg-angle="${key}">बैकग्राउंड हटाएं</button>
                </div>`).join('')}
            </div>
            <button type="button" class="sm-dash-submit" data-action="bg-remove-product">ऑटो बैकग्राउंड हटाएं / फ़ोटो एडिट करें</button>
            <div class="sm-dash-fields-row"><textarea class="sm-dash-field" name="description" rows="3" placeholder="Product description"></textarea>
              <button type="button" class="sm-dash-chip" data-ai-description>AI से डिस्क्रिप्शन लिखें</button></div>
            <div class="sm-dash-fields-row"><label>GST %<input class="sm-dash-field" name="gst" type="number" min="0" max="100" step="0.01"></label>
              <label>Background<input class="sm-dash-field" name="background" type="color" value="#ffffff"></label></div>
            <button type="button" class="sm-dash-submit" data-action="product-tryon" data-product-tryon hidden>पहनकर देखें</button>
            <label class="sm-dash-tryon-toggle"><input type="checkbox" name="tryOnEnabled"> वर्चुअल ट्राई-ऑन (पहनकर देखें) चालू करें</label>
            <section><strong>प्रोडक्ट वीडियो क्लिप जोड़ें</strong>
              <p>अवधि: 2 सेकंड से अधिकतम 30 सेकंड (MP4 / WebM)<br>अधिकतम साइज: 15 MB<br>केवल अपना/असली प्रोडक्ट वीडियो अपलोड करें (कोई कॉपीराइट या आपत्तिजनक सामग्री नहीं)</p>
              <label class="sm-dash-tryon-toggle"><input type="checkbox" data-video-terms> मैंने वीडियो नियम/शर्तें पढ़ीं और स्वीकार करता/करती हूँ</label>
              <input class="sm-dash-field" type="file" accept="video/mp4,video/webm" data-product-video>
              <video data-product-video-preview class="sm-product-video-preview" controls hidden></video>
              <button type="button" class="sm-dash-chip" data-generate-video>AI से वीडियो क्लिप बनाएं</button>
            </section>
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
      if (event.target.closest('[data-ai-description]')) {
        const form = event.target.closest('form[data-form="product"]');
        const button = event.target.closest('[data-ai-description]');
        if (form) generateDescription(form, button).catch(error => {
          console.error('AI product description generation failed.', error);
          toast(error.message);
        });
        return;
      }
      if (event.target.closest('[data-generate-video]')) {
        const form = event.target.closest('form[data-form="product"]');
        if (form) generateProductVideo(form, event.target.closest('[data-generate-video]')).catch(error => {
          console.error('Product video generation failed.', error);
          toast(error.message);
        });
        return;
      }
      if (!action) return;
      switch (action.dataset.action) {
        case 'profile': if (window.SelfProfileKyc) window.SelfProfileKyc.openModal(); break;
        case 'live-geo-ai': if (window.SMGeoAI) window.SMGeoAI.open(); else toast('लाइव लोकेशन मॉड्यूल लोड हो रहा है।'); break;
        case 'product': mount.querySelector('#sm-add-product-card').scrollIntoView({ behavior: 'smooth', block: 'center' }); mount.querySelector('[data-form="product"] [name="name"]').focus(); break;
        case 'channel-hub': if (window.SMBulkChannelHub) window.SMBulkChannelHub.open(); else toast('Bulk Channel Hub मॉड्यूल लोड नहीं हुआ।'); break;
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
          const slot = action.dataset.bgAngle || 'front';
          const input = form.querySelector(`[data-product-angle="${slot}"]`);
          const file = input.files && input.files[0];
          const images = JSON.parse(form.dataset.productImages || '{}');
          window.SMBgRemover.open({
            file,
            onUse: async dataUrl => {
              const blob = await (await fetch(dataUrl)).blob();
              const optimized = await window.SMImageOptimizer.optimizeFile(new File([blob], 'edited.png', { type: blob.type }), { maxDimension: 1200, format: blob.type === 'image/png' ? 'image/png' : 'image/webp' });
              images[slot] = optimized.dataUrl;
              form.dataset.productImages = JSON.stringify(images);
              const preview = form.querySelector(`[data-angle-preview="${slot}"]`);
              preview.src = optimized.dataUrl;
              preview.hidden = false;
              form.querySelector(`[data-angle-size="${slot}"]`).textContent = `एडिट के बाद: ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)}`;
              input.value = '';
            }
          });
          break;
        }
        case 'product-tryon': {
          const form = action.closest('form[data-form="product"]');
          if (!form || !window.SMVirtualTryon) {
            toast('Virtual Try-On मॉड्यूल लोड नहीं हुआ।');
            break;
          }
          window.SMVirtualTryon.open({
            product: {
              id: `seller-preview-${Date.now()}`,
              title: form.querySelector('[name="name"]').value.trim(),
              cat: form.querySelector('[name="category"]').value,
              image: JSON.parse(form.dataset.productImages || '{}').front || '',
              images: JSON.parse(form.dataset.productImages || '{}')
            }
          });
          break;
        }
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
        case 'product': addProduct(form).catch(error => { console.error('Unable to add product.', error); toast(error.message || 'प्रोडक्ट सेव नहीं हो सका।'); }); break;
        case 'demand': submitDemand(form); break;
        case 'sale': if (window.sellerLaunchSale) window.sellerLaunchSale(); break;
        case 'offer': if (window.publishFreeOffer) window.publishFreeOffer(); break;
        case 'qr': if (window.generateSellerQr) window.generateSellerQr(); break;
      }
    });
    mount.addEventListener('change', event => {
      const productForm = event.target.closest('form[data-form="product"]');
      if (productForm && (event.target.matches('[name="category"]') || event.target.matches('[name="tryOnEnabled"]'))) {
        syncProductTryOn(productForm, event.target.matches('[name="category"]'));
      }
      const input = event.target.closest('[data-product-angle]');
      if (!input || !input.files || !input.files[0]) return;
      const file = input.files[0];
      if (!file.type.startsWith('image/') || file.size > 15 * 1024 * 1024) {
        toast('15 MB से छोटी image फ़ाइल चुनें।');
        input.value = '';
        return;
      }
      const form = input.closest('form');
      input.disabled = true;
      window.SMImageOptimizer.optimizeFile(file, { maxDimension: 1200 }).then(optimized => {
        const images = JSON.parse(form.dataset.productImages || '{}');
        images[input.dataset.productAngle] = optimized.dataUrl;
        form.dataset.productImages = JSON.stringify(images);
        const preview = form.querySelector(`[data-angle-preview="${input.dataset.productAngle}"]`);
        preview.src = optimized.dataUrl;
        preview.hidden = false;
        form.querySelector(`[data-angle-size="${input.dataset.productAngle}"]`).textContent =
          `पहले: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → अब: ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`;
        if (input.dataset.productAngle === 'front') syncProductTryOn(form, true);
      }).catch(error => {
        console.error('Unable to optimize product image.', error);
        toast(error.message);
        input.value = '';
      }).finally(() => { input.disabled = false; });
      return;
    });
    mount.addEventListener('change', event => {
      const videoInput = event.target.closest('[data-product-video]');
      if (videoInput) validateProductVideo(videoInput);
    });
    mount.addEventListener('input', event => {
      const form = event.target.closest('form[data-form="product"]');
      if (form && event.target.matches('[name="name"]')) syncProductTryOn(form, true);
    });
    document.addEventListener('self-profile-updated', () => {
      const card = mount.querySelector('#sm-profile-card');
      if (card && window.SelfProfileKyc) card.innerHTML = window.SelfProfileKyc.renderCard();
    });
    document.addEventListener('self-gst-updated', () => refreshGstSummary(mount));
  }
  async function addProduct(form) {
    const values = new FormData(form);
    const name = String(values.get('name') || '').trim();
    const price = Number(values.get('price'));
    const stock = String(values.get('stock') || '').trim();
    const category = String(values.get('category') || '').trim();
    if (!name || !Number.isFinite(price) || price <= 0 || !stock || !category) {
      toast('प्रोडक्ट की जानकारी सही तरह भरें।');
      return;
    }
    if (form.dataset.videoPending === '1') {
      toast('वीडियो की अवधि जाँच पूरी होने तक प्रतीक्षा करें।');
      return;
    }
    const images = JSON.parse(form.dataset.productImages || '{}');
    if (!images.front) {
      toast('फ्रंट साइड इमेज अपलोड करें।');
      return;
    }
    if (typeof products === 'undefined' || !Array.isArray(products)) {
      toast('प्रोडक्ट सूची उपलब्ध नहीं है।');
      return;
    }
    const seller = localStorage.getItem('self_user_name') || 'Seller';
    const product = {
      id: Date.now(),
      title: name,
      seller,
      price,
      old: price,
      stock,
      cat: category,
      icon: '📦',
      image: images.front,
      images,
      sku: String(values.get('sku') || '').trim(),
      hsn: String(values.get('hsn') || '').trim(),
      gst: Number(values.get('gst')) || 0,
      colorSize: String(values.get('colorSize') || '').trim(),
      description: String(values.get('description') || '').trim(),
      videoAssetId: '',
      bg: '#dcfce7',
      storeSlug: localStorage.getItem('self_store_slug') || (window.SMStoreSlugify && window.SMStoreSlugify(seller)) || '',
      tryOnEnabled: form.querySelector('[name="tryOnEnabled"]').checked
    };
    const videoFile = form._videoBlob;
    if (videoFile) {
      if (!window.SMImageOptimizer) throw new Error('Media optimizer मॉड्यूल उपलब्ध नहीं है।');
      product.videoAssetId = await window.SMImageOptimizer.saveAsset(videoFile);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('self_marketplace_products') || '[]');
      if (!Array.isArray(saved)) throw new Error('Stored product catalog is invalid.');
      localStorage.setItem('self_marketplace_products', JSON.stringify([
        product,
        ...saved.filter(item => String(item.id) !== String(product.id))
      ]));
    } catch (error) {
      console.error('Unable to save product for the storefront.', error);
      toast('प्रोडक्ट स्टोर पर सेव नहीं हो सका।');
      return;
    }
    products.unshift(product);
    if (typeof renderTop8 === 'function') renderTop8();
    if (typeof renderAllRows === 'function') renderAllRows();
    form.reset();
    form.dataset.productImages = '{}';
    form._videoBlob = null;
    syncProductTryOn(form, false);
    form.querySelectorAll('[data-angle-preview]').forEach(preview => { preview.removeAttribute('src'); preview.hidden = true; });
    form.querySelectorAll('[data-angle-size]').forEach(badge => { badge.textContent = ''; });
    const videoPreview = form.querySelector('[data-product-video-preview]');
    if (videoPreview) { URL.revokeObjectURL(videoPreview.src); videoPreview.removeAttribute('src'); videoPreview.hidden = true; }
    toast('प्रोडक्ट जोड़ा गया।');
  }
  function syncProductTryOn(form, autoCheck) {
    const checkbox = form.querySelector('[name="tryOnEnabled"]');
    const button = form.querySelector('[data-product-tryon]');
    if (!checkbox || !button) return;
    const product = {
      title: form.querySelector('[name="name"]').value,
      cat: form.querySelector('[name="category"]').value
    };
    const eligible = !!(window.SMVirtualTryon && window.SMVirtualTryon.isWearableProduct(product));
    if (autoCheck) checkbox.checked = eligible;
    button.hidden = !eligible || !checkbox.checked;
  }
  async function generateDescription(form, button) {
    const title = form.querySelector('[name="name"]').value.trim();
    if (!title) throw new Error('पहले प्रोडक्ट का नाम भरें।');
    button.disabled = true;
    try {
      const response = await fetch('/api/ai/product-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category: form.querySelector('[name="category"]').value,
          price: form.querySelector('[name="price"]').value,
          color: form.querySelector('[name="colorSize"]').value,
          size: form.querySelector('[name="colorSize"]').value,
          platform: 'Self Marketplace',
          language: 'Hindi'
        })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'AI description तैयार नहीं हुआ।');
      form.querySelector('[name="description"]').value = data.description;
    } finally { button.disabled = false; }
  }
  function validateProductVideo(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const form = input.closest('form');
    form._videoBlob = null;
    form.dataset.videoPending = '1';
    const terms = form.querySelector('[data-video-terms]');
    if (!terms.checked) {
      delete form.dataset.videoPending;
      input.value = '';
      toast('वीडियो जोड़ने से पहले नियम/शर्तें स्वीकार करें।');
      return;
    }
    if (!['video/mp4', 'video/webm'].includes(file.type) || file.size > 15 * 1024 * 1024) {
      delete form.dataset.videoPending;
      input.value = '';
      toast('2–30 सेकंड का MP4/WebM वीडियो (अधिकतम 15 MB) चुनें।');
      return;
    }
    const preview = form.querySelector('[data-product-video-preview]');
    const source = URL.createObjectURL(file);
    preview.src = source;
    preview.hidden = false;
    preview.onloadedmetadata = () => {
      if (preview.duration < 2 || preview.duration > 30) {
        URL.revokeObjectURL(source);
        preview.removeAttribute('src');
        preview.hidden = true;
        input.value = '';
        form._videoBlob = null;
        delete form.dataset.videoPending;
        toast('वीडियो की अवधि 2 से 30 सेकंड के बीच होनी चाहिए।');
        return;
      }
      form._videoBlob = file;
      delete form.dataset.videoPending;
      toast('वीडियो तैयार है।');
    };
    preview.onerror = () => {
      URL.revokeObjectURL(source);
      preview.removeAttribute('src');
      preview.hidden = true;
      input.value = '';
      delete form.dataset.videoPending;
      toast('वीडियो preview पढ़ा नहीं जा सका।');
    };
  }
  async function make360Reel(form) {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      throw new Error('इस browser में 360° reel रिकॉर्डिंग उपलब्ध नहीं है।');
    }
    const sources = Object.values(JSON.parse(form.dataset.productImages || '{}')).filter(Boolean);
    if (sources.length < 4) throw new Error('360° reel के लिए 4–5 product images अपलोड करें।');
    const images = await Promise.all(sources.slice(0, 5).map(source => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('रील के लिए product image लोड नहीं हुई।'));
      image.src = source;
    })));
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 720;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas उपलब्ध नहीं है।');
    const stream = canvas.captureStream(12);
    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
      .find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error('इस browser में WebM video export उपलब्ध नहीं है।');
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 320000 });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const done = new Promise((resolve, reject) => {
      recorder.onerror = () => reject(new Error('रील रिकॉर्ड नहीं हो सकी।'));
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });
    recorder.start();
    const started = Date.now();
    await new Promise(resolve => {
      const draw = () => {
        const elapsed = Date.now() - started;
        const index = Math.floor(elapsed / 1200) % images.length;
        const next = images[index];
        const ratio = Math.min(640 / next.naturalWidth, 560 / next.naturalHeight);
        const width = next.naturalWidth * ratio;
        const height = next.naturalHeight * ratio;
        context.fillStyle = '#f0fdf4';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.save();
        context.translate(canvas.width / 2, canvas.height / 2 - 30);
        context.rotate(Math.sin(elapsed / 1100) * 0.06);
        context.drawImage(next, -width / 2, -height / 2, width, height);
        context.restore();
        context.fillStyle = '#166534';
        context.font = 'bold 34px system-ui';
        context.textAlign = 'center';
        context.fillText(form.querySelector('[name="name"]').value.slice(0, 30) || 'Product', 360, 675);
        if (elapsed < 6000) requestAnimationFrame(draw);
        else resolve();
      };
      requestAnimationFrame(draw);
    });
    recorder.stop();
    stream.getTracks().forEach(track => track.stop());
    return done;
  }
  async function generateProductVideo(form, button) {
    if (!form.querySelector('[data-video-terms]').checked) {
      throw new Error('AI video बनाने से पहले वीडियो नियम/शर्तें स्वीकार करें।');
    }
    const images = Object.values(JSON.parse(form.dataset.productImages || '{}')).filter(Boolean).slice(0, 5);
    if (images.length < 4) throw new Error('AI video reel के लिए 4–5 product images अपलोड करें।');
    button.disabled = true;
    button.textContent = 'वीडियो तैयार हो रहा है…';
    try {
      const response = await fetch('/api/ai/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.querySelector('[name="name"]').value, images })
      });
      if (response.ok && (response.headers.get('content-type') || '').startsWith('video/')) {
        form._videoBlob = await response.blob();
      } else {
        const data = await response.json().catch(() => ({}));
        if (!data.fallback) throw new Error(data.error || 'Video provider ने reel नहीं बनाई।');
        form._videoBlob = await make360Reel(form);
      }
      if (form._videoBlob.size > 15 * 1024 * 1024) throw new Error('तैयार वीडियो 15 MB से बड़ा है।');
      const preview = form.querySelector('[data-product-video-preview]');
      if (preview.src) URL.revokeObjectURL(preview.src);
      preview.src = URL.createObjectURL(form._videoBlob);
      preview.hidden = false;
      toast('360° animated product reel तैयार है।');
    } finally {
      button.disabled = false;
      button.textContent = 'AI से वीडियो क्लिप बनाएं';
    }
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
