const headerMount = document.getElementById('header-component');

if (!headerMount) {
  throw new Error('Header component mount point not found.');
}

const headerStyles = document.createElement('style');
headerStyles.textContent = `
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }

  header, .header-bar {
    position: relative;
    left: 0;
    right: 0;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    margin: 0;
    padding: 8px 12px;
    box-sizing: border-box;
    background: linear-gradient(135deg, #be185d 0%, #db2777 50%, #e11d48 100%);
    box-shadow: 0 4px 12px rgba(190, 24, 93, 0.28);
  }

  .header-inner {
    width: 100%;
    min-width: 0;
    margin: 0 auto;
    padding: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .brand-box {
    display: flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .bag-green {
    width: 30px;
    height: 30px;
    background: #16a34a;
    border: 1.5px solid #fff;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .brand-txt {
    font-size: 1.55rem;
    font-weight: 900;
    color: #fff;
  }

  .search-cluster {
    display: flex;
    align-items: center;
    gap: 5px;
    flex: 1 1 auto;
    min-width: 0;
    max-width: 540px;
  }

  .search-input-box {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    background: #fff;
    border-radius: 7px;
    padding: 0 8px;
    height: 29px;
  }

  .search-input-box input {
    border: none;
    outline: none;
    width: 100%;
    min-width: 0;
    font-size: 0.86rem;
    padding: 0 5px;
  }

  .voice-btn {
    background: #fef08a;
    color: #854d0e;
    border: none;
    border-radius: 5px;
    padding: 2px 7px;
    font-size: 0.8rem;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }

  .cat-drop-btn {
    background: #065f46;
    color: #facc15;
    border: 1px solid rgba(255, 255, 255, 0.25);
    height: 29px;
    padding: 0 9px;
    border-radius: 7px;
    font-size: 0.82rem;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }

  .right-cluster {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .btn-tts {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.4);
    height: 29px;
    padding: 0 8px;
    border-radius: 7px;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }

  .sm-geo-ai-header-trigger {
    background: #dcfce7;
    color: #166534;
    border-color: #bbf7d0;
  }

  .btn-login-front {
    background: #fff;
    color: #166534;
    border: 1px solid #dcfce7;
    height: 29px;
    padding: 0 10px;
    border-radius: 7px;
    font-size: 0.85rem;
    font-weight: 900;
    cursor: pointer;
    white-space: nowrap;
  }

  .btn-login-front.logged {
    background: #dcfce7;
    color: #166534;
  }

  .cart-black-btn {
    position: relative;
    overflow: visible;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #166534;
    border: 1px solid #dcfce7;
    border-radius: 8px;
    width: 34px;
    height: 30px;
    padding: 0;
    cursor: pointer;
    flex-shrink: 0;
  }

  .cart-black-btn svg {
    display: block;
    width: 18px;
    height: 18px;
  }

  .cart-red-dot {
    position: absolute;
    top: -6px;
    right: -6px;
    background: #dc2626;
    color: #fff;
    font-size: 10px;
    font-weight: 800;
    min-width: 16px;
    height: 16px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 4px;
    line-height: 1;
  }

  @media (max-width: 768px) {
    .header-inner {
      gap: 5px;
    }

    .brand-box {
      order: 1;
    }

    .right-cluster {
      order: 2;
      margin-left: auto;
      gap: 4px;
    }

    .search-cluster {
      order: 3;
      flex: 1 1 100%;
      max-width: none;
    }
  }
`;
document.head.appendChild(headerStyles);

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