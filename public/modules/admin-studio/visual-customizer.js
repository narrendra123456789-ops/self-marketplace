window.SM_LIVE_CFG = {
  headerBg: '',
  pageBg: '',
  cardBg: '',
  buyBtnBg: '#dc2626',
  searchWidth: 100,
  searchHeight: 38,
  btnScale: 100,
  dividerWidth: 0,
  dividerColor: '#e2e8f0',
  hideBanners: false,
  headerOrder: ['search', 'speak', 'category', 'lang'],
  logoDataUrl: '',
  bannerDataUrl: '',
  buyIconDataUrl: '',
  customWidgets: []
};

function applyLiveVisualConfig(cfg) {
  if (!cfg) return;
  window.SM_LIVE_CFG = Object.assign({}, window.SM_LIVE_CFG, cfg);
  const c = window.SM_LIVE_CFG;

  let st = document.getElementById('smAdminDynamicStyle');
  if (!st) {
    st = document.createElement('style');
    st.id = 'smAdminDynamicStyle';
    document.head.appendChild(st);
  }

  const scaleVal = (c.btnScale || 100) / 100;
  st.textContent = `
    ${c.headerBg ? `header, .top-bar, nav { background: ${c.headerBg} !important; }` : ''}
    ${c.pageBg ? `body { background: ${c.pageBg} !important; }` : ''}
    ${c.cardBg ? `[class*="card"], .product-card { background: ${c.cardBg} !important; }` : ''}
    .sm-red-buy-icon {
      background: ${c.buyBtnBg || '#dc2626'} !important;
      transform: scale(${scaleVal});
    }
    header input, input[type="search"], input[placeholder*="खोज"], input[placeholder*="Search"] {
      width: ${c.searchWidth || 100}% !important;
      height: ${c.searchHeight || 38}px !important;
    }
    hr, .divider, .section-divider {
      display: ${Number(c.dividerWidth) === 0 ? 'none' : 'block'} !important;
      border-top: ${c.dividerWidth || 0}px solid ${c.dividerColor || '#e2e8f0'} !important;
    }
    ${c.hideBanners ? `.promo-banner, .flash-banner, [class*="banner"] { display: none !important; }` : ''}
  `;

  // कस्टम लोगो लागू करें
  if (c.logoDataUrl) {
    const logoImg = document.querySelector('header img, .brand img, .logo img');
    if (logoImg) {
      logoImg.src = c.logoDataUrl;
    } else {
      const brandEl = document.querySelector('header a, header .brand, header div');
      if (brandEl && !document.getElementById('smCustomLogoImg')) {
        const im = document.createElement('img');
        im.id = 'smCustomLogoImg';
        im.src = c.logoDataUrl;
        im.style.cssText = 'height:34px;width:auto;border-radius:6px;margin-right:8px;vertical-align:middle;';
        brandEl.prepend(im);
      }
    }
  }

  // कस्टम बैनर लागू करें
  let customBannerHost = document.getElementById('smCustomAdminBannerHost');
  if (c.bannerDataUrl && !c.hideBanners) {
    if (!customBannerHost) {
      customBannerHost = document.createElement('div');
      customBannerHost.id = 'smCustomAdminBannerHost';
      customBannerHost.style.cssText = 'max-width:1100px;margin:8px auto;padding:0 10px;';
      const hdr = document.querySelector('header') || document.body.firstElementChild;
      if (hdr && hdr.nextSibling) hdr.parentNode.insertBefore(customBannerHost, hdr.nextSibling);
    }
    customBannerHost.innerHTML = `<img src="${c.bannerDataUrl}" style="width:100%;max-height:170px;object-fit:cover;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.08);">`;
  } else if (customBannerHost) {
    customBannerHost.innerHTML = '';
  }

  // हेडर आइटम का क्रम (Order) लागू करें
  if (Array.isArray(c.headerOrder)) {
    const searchInp = document.querySelector('header input, input[placeholder*="खोज"], input[placeholder*="Search"]');
    const row = searchInp ? searchInp.parentElement : null;
    if (row) {
      const mapEl = {
        search: searchInp,
        speak: Array.from(row.querySelectorAll('button')).find(b => /बोलें|Speak/i.test(b.textContent)),
        category: Array.from(row.querySelectorAll('button, select')).find(b => /कैटेगरी|Categor/i.test(b.textContent)),
        lang: document.getElementById('smOwnLangBtn')
      };
      c.headerOrder.forEach(key => {
        if (mapEl[key]) row.appendChild(mapEl[key]);
      });
    }
  }

  // कस्टम विजेट्स / बटन रेंडर करें
  let widgetZone = document.getElementById('smAdminCustomWidgetZone');
  if (!widgetZone) {
    widgetZone = document.createElement('div');
    widgetZone.id = 'smAdminCustomWidgetZone';
    widgetZone.style.cssText = 'max-width:1100px;margin:6px auto;padding:0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
    const hdr = document.querySelector('header') || document.body.firstElementChild;
    if (hdr && hdr.nextSibling) hdr.parentNode.insertBefore(widgetZone, hdr.nextSibling);
  }
  widgetZone.innerHTML = (c.customWidgets || []).map((w, idx) => {
    if (w.type === 'html') return `<div style="position:relative;">${w.code}</div>`;
    return `<a href="${w.link || '#'}" style="background:${w.color || '#059669'};color:#fff;text-decoration:none;padding:7px 13px;border-radius:9px;font-weight:700;font-size:0.82rem;display:inline-flex;align-items:center;gap:5px;">${w.label || 'नया बटन'}</a>`;
  }).join('');
}

function renderAdminVisualStudio() {
  return `
  <button id="smOpenAdminStudioBtn" class="notranslate" translate="no" onclick="openAdminStudioAuth()" style="position:fixed;left:12px;bottom:12px;z-index:9998;background:linear-gradient(135deg,#065f46,#059669);color:#fff;border:none;border-radius:999px;padding:8px 14px;font-size:0.78rem;font-weight:800;box-shadow:0 4px 14px rgba(6,95,70,0.35);cursor:pointer;">
    🎨 Admin Studio
  </button>

  <div id="smAdminStudioPanel" class="notranslate" translate="no" style="display:none;position:fixed;left:0;top:0;bottom:0;width:340px;max-width:92vw;background:#ffffff;z-index:10001;box-shadow:6px 0 28px rgba(0,0,0,0.18);flex-direction:column;border-right:2px solid #059669;">
    <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:12px 14px;">
      <h3 style="margin:0;font-size:0.95rem;color:#fff;">🎨 Live Visual Page Customizer</h3>
      <button onclick="document.getElementById('smAdminStudioPanel').style.display='none'" style="border:none;background:rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:3px 9px;font-weight:700;cursor:pointer;">✕</button>
    </div>

    <div style="flex:1;overflow-y:auto;padding:12px;font-size:0.82rem;color:#0f172a;">
      <!-- 1. रंग नियंत्रण -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;margin-bottom:6px;color:#065f46;">1. रंग और थीम (Colors)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <label>हेडर रंग <input type="color" id="cfgHeaderBg" value="#dc2626" onchange="updateCfgField('headerBg', this.value)" style="width:100%;height:28px;border:none;cursor:pointer;"></label>
          <label>पेज बैकग्राउंड <input type="color" id="cfgPageBg" value="#f1f5f9" onchange="updateCfgField('pageBg', this.value)" style="width:100%;height:28px;border:none;cursor:pointer;"></label>
          <label>कार्ड रंग <input type="color" id="cfgCardBg" value="#ffffff" onchange="updateCfgField('cardBg', this.value)" style="width:100%;height:28px;border:none;cursor:pointer;"></label>
          <label>Buy बटन रंग <input type="color" id="cfgBuyBtnBg" value="#dc2626" onchange="updateCfgField('buyBtnBg', this.value)" style="width:100%;height:28px;border:none;cursor:pointer;"></label>
        </div>
      </div>

      <!-- 2. साइज़ और डिवाइडर लाइनें -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;margin-bottom:6px;color:#065f46;">2. सर्च बार, बटन व डिवाइडर लाइन</div>
        <label style="display:block;margin-bottom:5px;">सर्च बार चौड़ाई: <span id="lblSearchW">100%</span>
          <input type="range" min="40" max="100" value="100" oninput="document.getElementById('lblSearchW').textContent=this.value+'%';updateCfgField('searchWidth', this.value)" style="width:100%;">
        </label>
        <label style="display:block;margin-bottom:5px;">सर्च बार ऊँचाई: <span id="lblSearchH">38px</span>
          <input type="range" min="28" max="56" value="38" oninput="document.getElementById('lblSearchH').textContent=this.value+'px';updateCfgField('searchHeight', this.value)" style="width:100%;">
        </label>
        <label style="display:block;margin-bottom:5px;">Buy आइकॉन साइज़: <span id="lblBtnS">100%</span>
          <input type="range" min="75" max="135" value="100" oninput="document.getElementById('lblBtnS').textContent=this.value+'%';updateCfgField('btnScale', this.value)" style="width:100%;">
        </label>
        <label style="display:block;margin-bottom:5px;">बीच की डिवाइडर लाइन मोटाई (0 = हटाएं): <span id="lblDivW">0px</span>
          <input type="range" min="0" max="4" value="0" oninput="document.getElementById('lblDivW').textContent=this.value+'px';updateCfgField('dividerWidth', this.value)" style="width:100%;">
        </label>
        <label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-weight:700;">
          <input type="checkbox" id="cfgHideBanners" onchange="updateCfgField('hideBanners', this.checked)"> प्रचार बैनर छिपाएं (Hide Banners)
        </label>
      </div>

      <!-- 3. बटन व सर्च बार इधर-उधर करें -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;margin-bottom:6px;color:#065f46;">3. हेडर आइटम इधर-उधर करें (Move)</div>
        <div id="smHeaderOrderList" style="display:flex;flex-direction:column;gap:4px;"></div>
      </div>

      <!-- 4. PNG / लोगो / बैनर / Buy आइकॉन अपलोड -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;margin-bottom:6px;color:#065f46;">4. इमेज / PNG अपलोड करें</div>
        <div style="margin-bottom:6px;">
          <div style="font-weight:700;">अपना लोगो (PNG/JPG):</div>
          <input type="file" accept="image/*" onchange="handleAdminImageUpload(this, 'logoDataUrl')" style="width:100%;font-size:0.75rem;">
        </div>
        <div style="margin-bottom:6px;">
          <div style="font-weight:700;">होम बैनर इमेज:</div>
          <input type="file" accept="image/*" onchange="handleAdminImageUpload(this, 'bannerDataUrl')" style="width:100%;font-size:0.75rem;">
        </div>
        <div>
          <div style="font-weight:700;">कस्टम Buy आइकॉन (PNG):</div>
          <input type="file" accept="image/*" onchange="handleAdminImageUpload(this, 'buyIconDataUrl')" style="width:100%;font-size:0.75rem;">
        </div>
      </div>

      <!-- 5. नया बटन या कॉपी-पेस्ट विजेट जोड़ें -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;margin-bottom:6px;color:#065f46;">5. नया बटन या कॉपी-पेस्ट कोड जोड़ें</div>
        <input id="newBtnLabel" placeholder="बटन का नाम (जैसे: ऑफर देखें)" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:5px;">
        <div style="display:flex;gap:5px;margin-bottom:6px;">
          <input id="newBtnLink" placeholder="लिंक (जैसे: #offers)" style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:6px;">
          <input type="color" id="newBtnColor" value="#059669" style="width:36px;height:30px;border:none;">
          <button onclick="addCustomAdminButton()" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:0 10px;font-weight:700;cursor:pointer;">+ जोड़ें</button>
        </div>
        <textarea id="newCustomHtmlCode" rows="2" placeholder="या यहाँ कोई भी HTML / विजेट कोड कॉपी-पेस्ट करें..." style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:0.75rem;"></textarea>
        <div style="display:flex;gap:5px;margin-top:4px;">
          <button onclick="addCustomHtmlWidget()" style="flex:1;background:#0f766e;color:#fff;border:none;border-radius:6px;padding:6px;font-weight:700;cursor:pointer;">+ कोड विजेट लगाएं</button>
          <button onclick="clearCustomWidgets()" style="background:#fee2e2;color:#dc2626;border:none;border-radius:6px;padding:6px 8px;font-weight:700;cursor:pointer;">साफ़ करें</button>
        </div>
      </div>
    </div>

    <div style="padding:10px 12px;border-top:1px solid #e2e8f0;background:#f8fafc;display:flex;gap:6px;">
      <button onclick="saveAdminStudioToServer()" style="flex:2;background:#059669;color:#fff;border:none;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;">💾 Save & Publish (Live)</button>
      <button onclick="resetAdminStudioCfg()" style="flex:1;background:#e2e8f0;color:#0f172a;border:none;border-radius:9px;padding:10px;font-weight:700;cursor:pointer;">रीसेट</button>
    </div>
  </div>`;
}

function openAdminStudioAuth() {
  let pin = sessionStorage.getItem('sm_admin_pin');
  if (!pin) {
    pin = prompt('🔐 एडमिन कस्टमाइज़र खोलने के लिए पिन डालें (डिफ़ॉल्ट पिन: Self@2026):');
    if (!pin) return;
    if (pin !== 'Self@2026') { alert('❌ गलत एडमिन पिन!'); return; }
    sessionStorage.setItem('sm_admin_pin', pin);
  }
  renderHeaderOrderControls();
  document.getElementById('smAdminStudioPanel').style.display = 'flex';
}

function updateCfgField(key, val) {
  window.SM_LIVE_CFG[key] = val;
  applyLiveVisualConfig(window.SM_LIVE_CFG);
  if (key === 'buyIconDataUrl' && typeof applyCleanRedBuyAndRemoveStrips === 'function') {
    document.querySelectorAll('[data-red-buy-done]').forEach(b => delete b.dataset.redBuyDone);
    applyCleanRedBuyAndRemoveStrips();
  }
}

function renderHeaderOrderControls() {
  const names = { search: '🔍 सर्च बार', speak: '🎙️ बोलें बटन', category: '📂 कैटेगरी', lang: '🌐 भाषा बटन' };
  const box = document.getElementById('smHeaderOrderList');
  if (!box) return;
  const arr = window.SM_LIVE_CFG.headerOrder || ['search', 'speak', 'category', 'lang'];
  box.innerHTML = arr.map((k, i) => `
    <div style="display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:4px 8px;">
      <span style="font-weight:700;">${names[k] || k}</span>
      <div>
        <button onclick="moveHeaderItem(${i}, -1)" style="border:1px solid #cbd5e1;background:#f1f5f9;border-radius:4px;padding:1px 6px;cursor:pointer;">⬅️</button>
        <button onclick="moveHeaderItem(${i}, 1)" style="border:1px solid #cbd5e1;background:#f1f5f9;border-radius:4px;padding:1px 6px;cursor:pointer;">➡️</button>
      </div>
    </div>
  `).join('');
}

function moveHeaderItem(idx, dir) {
  const arr = [...(window.SM_LIVE_CFG.headerOrder || ['search', 'speak', 'category', 'lang'])];
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  window.SM_LIVE_CFG.headerOrder = arr;
  renderHeaderOrderControls();
  applyLiveVisualConfig(window.SM_LIVE_CFG);
}

function handleAdminImageUpload(input, key) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => updateCfgField(key, e.target.result);
  reader.readAsDataURL(file);
}

function addCustomAdminButton() {
  const label = document.getElementById('newBtnLabel').value.trim();
  const link = document.getElementById('newBtnLink').value.trim() || '#';
  const color = document.getElementById('newBtnColor').value;
  if (!label) return;
  window.SM_LIVE_CFG.customWidgets.push({ type: 'btn', label, link, color });
  document.getElementById('newBtnLabel').value = '';
  applyLiveVisualConfig(window.SM_LIVE_CFG);
}

function addCustomHtmlWidget() {
  const code = document.getElementById('newCustomHtmlCode').value.trim();
  if (!code) return;
  window.SM_LIVE_CFG.customWidgets.push({ type: 'html', code });
  document.getElementById('newCustomHtmlCode').value = '';
  applyLiveVisualConfig(window.SM_LIVE_CFG);
}

function clearCustomWidgets() {
  window.SM_LIVE_CFG.customWidgets = [];
  applyLiveVisualConfig(window.SM_LIVE_CFG);
}

async function saveAdminStudioToServer() {
  localStorage.setItem('sm_live_site_cfg_backup', JSON.stringify(window.SM_LIVE_CFG));
  try {
    const res = await fetch('/api/site-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': sessionStorage.getItem('sm_admin_pin') || 'Self@2026'
      },
      body: JSON.stringify(window.SM_LIVE_CFG)
    });
    const data = await res.json();
    if (data.ok) alert('✅ सभी बदलाव लाइव सर्वर पर सेव हो गए हैं! अब हर यूज़र को यही नया डिज़ाइन दिखेगा।');
    else alert('⚠️ सर्वर संदेश: ' + (data.msg || 'सेव त्रुटि'));
  } catch (e) {
    alert('✅ बदलाव लोकल रूप से सेव हो गए हैं।');
  }
}

function resetAdminStudioCfg() {
  if (!confirm('क्या आप सभी कस्टम बदलाव रीसेट करना चाहते हैं?')) return;
  localStorage.removeItem('sm_live_site_cfg_backup');
  location.reload();
}

window.addEventListener('DOMContentLoaded', async () => {
  const holder = document.createElement('div');
  holder.innerHTML = renderAdminVisualStudio();
  document.body.appendChild(holder);

  try {
    const r = await fetch('/api/site-config');
    const serverCfg = await r.json();
    if (serverCfg && Object.keys(serverCfg).length > 0) {
      applyLiveVisualConfig(serverCfg);
      return;
    }
  } catch (e) {}

  const localBackup = localStorage.getItem('sm_live_site_cfg_backup');
  if (localBackup) applyLiveVisualConfig(JSON.parse(localBackup));
});
