// Module 5: Auth Dashboard Module (public/modules/auth-dashboard.js)
// Replaces dummy 'Rajesh' with a fresh 2-step Mobile/OTP login, full logout, and post-login user dashboard.
module.exports = {
  renderModal: function() {
    return `
      <div class="modal-bg" id="loginModal">
        <div class="modal-box">
          <div class="modal-hd">
            <span id="authModalTitle">🔑 मोबाइल / OTP लॉगिन (2-Step Verification)</span>
            <button style="background:none; border:none; color:#fff; font-weight:900; cursor:pointer;" onclick="closeLoginModal()">✕</button>
          </div>
          <div class="modal-bd" id="authModalBody">
            <div id="authStep1">
              <p style="font-size:0.85rem; color:#475569; margin:0 0 8px;">अपना 10-अंकों का मोबाइल नंबर दर्ज करें:</p>
              <input type="tel" class="inp" id="loginPhoneInp" placeholder="मोबाइल नंबर (98XXXXXXXX)" maxlength="10" />
              <button class="btn-primary" onclick="SelfAuth.requestOtp()">OTP भेजें (Send OTP)</button>
            </div>
            <div id="authStep2" style="display:none;">
              <p style="font-size:0.85rem; color:#16a34a; font-weight:800; margin:0 0 8px;">✅ OTP भेजा गया! (Demo OTP: 2026)</p>
              <input type="text" class="inp" id="loginOtpInp" placeholder="4-अंकों का OTP दर्ज करें (2026)" maxlength="4" />
              <input type="text" class="inp" id="loginNameInp" placeholder="आपका नाम / दुकान का नाम" />
              <button class="btn-primary" style="background:#16a34a;" onclick="SelfAuth.verifyOtpAndLogin()">लॉगिन सत्यापित करें</button>
            </div>
          </div>
        </div>
      </div>

      <!-- User Dashboard Modal / View -->
      <div class="modal-bg" id="userDashboardModal">
        <div class="modal-box">
          <div class="modal-hd" style="background:linear-gradient(135deg,#1e1b4b,#3730a3);">
            <span>👤 यूज़र डैशबोर्ड (User Dashboard)</span>
            <button style="background:none; border:none; color:#fff; font-weight:900; cursor:pointer;" onclick="document.getElementById('userDashboardModal').classList.remove('open')">✕</button>
          </div>
          <div class="modal-bd">
            <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:12px; margin-bottom:10px; text-align:center;">
              <div style="font-size:2.5rem; margin-bottom:4px;">👤</div>
              <h3 id="dashUserName" style="margin:0; font-size:1.1rem; color:#065f46;">सदस्य</h3>
              <p id="dashUserPhone" style="margin:2px 0 0; font-size:0.85rem; color:#64748b;"></p>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px;">
              <button class="mini-cart" style="padding:10px; text-align:center;" onclick="document.getElementById('userDashboardModal').classList.remove('open'); showView('seller-panel');">🏪 दुकानदार पैनल</button>
              <button class="mini-cart" style="padding:10px; text-align:center;" onclick="document.getElementById('userDashboardModal').classList.remove('open'); showView('studio');">📸 पासपोर्ट स्टूडियो</button>
            </div>
            <button class="btn-primary" style="background:#dc2626;" onclick="SelfAuth.logout()">🚪 पूर्ण लॉगआउट (Logout)</button>
          </div>
        </div>
      </div>
    `;
  },
  requestOtp: function() {
    const phone = document.getElementById('loginPhoneInp').value.trim();
    if (phone.length < 10) return alert('कृपया सही 10-अंकों का मोबाइल नंबर दर्ज करें।');
    document.getElementById('authStep1').style.display = 'none';
    document.getElementById('authStep2').style.display = 'block';
    if (typeof toast === 'function') toast('📱 OTP भेजा गया (2026)');
  },
  verifyOtpAndLogin: function() {
    const otp = document.getElementById('loginOtpInp').value.trim();
    const name = document.getElementById('loginNameInp').value.trim() || 'स्वावलंबन सदस्य';
    const phone = document.getElementById('loginPhoneInp').value.trim();
    if (otp !== '2026' && otp !== '1234') return alert('गलत OTP! (डेमो OTP: 2026 भरें)');
    
    loggedUser = { name, phone };
    const btn = document.getElementById('loginBtn');
    btn.classList.add('logged');
    btn.textContent = '👤 ' + name.split(' ')[0];
    btn.onclick = () => SelfAuth.openDashboard();
    
    closeLoginModal();
    if (typeof toast === 'function') toast(`✅ स्वागत है, ${name}!`);
    if (typeof showView === 'function') showView('market');
  },
  openDashboard: function() {
    if (!loggedUser) return openLoginModal();
    document.getElementById('dashUserName').textContent = loggedUser.name;
    document.getElementById('dashUserPhone').textContent = 'मोबाइल: +91 ' + (loggedUser.phone || '98XXXXXXXX');
    document.getElementById('userDashboardModal').classList.add('open');
  },
  logout: function() {
    loggedUser = null;
    const btn = document.getElementById('loginBtn');
    btn.classList.remove('logged');
    btn.textContent = '🔑 Login';
    btn.onclick = () => openLoginModal();
    document.getElementById('userDashboardModal').classList.remove('open');
    if (typeof toast === 'function') toast('👋 सफलतापूर्वक लॉगआउट हो गए!');
    if (typeof showView === 'function') showView('market');
  }
};
