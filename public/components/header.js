const headerMount = document.getElementById('header-component');

if (!headerMount) {
  throw new Error('Header component mount point not found.');
}

headerMount.innerHTML = `
  <!-- 2. Full-Width Compact Header -->
  <header class="header-bar">
    <div class="header-inner">
      <div class="brand-box" onclick="resetHome()">
        <div class="bag-green" title="Self Marketplace">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M8.5 8V6.5C8.5 4.567 10.067 3 12 3C13.933 3 15.5 4.567 15.5 6.5V8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M5.2 8.2C5.2 7.54 5.74 7 6.4 7H17.6C18.26 7 18.8 7.54 18.8 8.2L19.8 19.2C19.91 20.41 18.96 21.45 17.75 21.45H6.25C5.04 21.45 4.09 20.41 4.2 19.2L5.2 8.2Z" fill="#fff"/>
            <path d="M9.5 11.5C10.2 12.6 11.1 13.1 12 13.1C12.9 13.1 13.8 12.6 14.5 11.5" stroke="#16a34a" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="brand-txt">Self.</span>
      </div>

      <div class="search-cluster">
        <div class="search-input-box">
          <span>🔍</span>
          <input type="text" id="searchInp" placeholder="खोजें या बोलें..." />
          <button class="voice-btn" onclick="startVoiceSearch()">🎙️ बोलें</button>
        </div>
        <button class="cat-drop-btn" onclick="toggleCatDrawer()">📂 कैटेगरी ▾</button>
        <button type="button" id="smOwnLangBtn" class="notranslate" translate="no" onclick="SelfCore.openModal('modLangVoice')" style="background:#0f766e;color:#fff;border:none;border-radius:8px;padding:7px 11px;font-size:0.8rem;font-weight:700;cursor:pointer;white-space:nowrap;">🌐 <span id="hdrLangText" class="notranslate" translate="no">हिंदी</span></button>
      </div>

      <div class="right-cluster">
        <button type="button" id="hdrLangBtn" class="btn-tts" onclick="if(window.openLangModal)openLangModal()">🌐 भाषा</button>
        <button type="button" id="smGeoAiHeaderTrigger" class="btn-tts sm-geo-ai-header-trigger" hidden aria-label="लाइव लोकेशन व AI सहायक" title="लाइव लोकेशन व AI सहायक" onclick="if(window.SMGeoAI)SMGeoAI.open({listen:true})">🎙️</button>
        <button type="button" class="btn-tts" onclick="if(window.toggleVoiceGuide)toggleVoiceGuide()">🔊 सुनें</button>
        <button type="button" class="btn-tts" onclick="if(window.openQrModal)openQrModal()">📱 QR</button>
        <button type="button" id="loginBtn" class="btn-login-front" onclick="if(window.handleHeaderAuthClick)handleHeaderAuthClick();else if(window.openLoginModal)openLoginModal()">Login</button>
        <button type="button" class="cart-black-btn" onclick="if(window.openCartDrawer)openCartDrawer()" aria-label="Cart">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M2.5 4H5.2L7.4 14.2C7.6 15.1 8.4 15.7 9.3 15.7H17.6C18.5 15.7 19.3 15.1 19.5 14.2L21.2 7.2H6.2" stroke="#facc15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="9.2" cy="19.2" r="1.8" fill="#facc15"/>
            <circle cx="17.2" cy="19.2" r="1.8" fill="#facc15"/>
          </svg>
          <span class="cart-red-dot" id="cartCount">0</span>
        </button>
      </div>
    </div>
  </header>
`;