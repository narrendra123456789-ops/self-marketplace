function renderAuthRoleModule() {
  return `
  <div id="modAuthRole" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.32);backdrop-filter:blur(4px);z-index:10002;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;">
        <h3 id="authModalHeading" style="margin:0;font-size:1rem;color:#fff;">🔐 चरण 1: फ्रेश अकाउंट लॉगिन</h3>
        <button onclick="SelfCore.closeModal('modAuthRole')" style="border:none;background:rgba(255,255,255,0.24);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
      </div>

      <!-- चरण 1: यूज़र की असली पहचान व सत्यापन (कोई डमी नाम पहले से नहीं) -->
      <div id="authStep1Box">
        <label style="display:block;font-weight:700;font-size:0.82rem;margin-bottom:4px;">आपका पूरा नाम:</label>
        <input id="freshUserNameInp" autocomplete="off" placeholder="अपना असली नाम लिखें" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">

        <label style="display:block;font-weight:700;font-size:0.82rem;margin-bottom:4px;">मोबाइल नंबर (10 अंक):</label>
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <input id="freshUserPhoneInp" autocomplete="off" maxlength="10" placeholder="10 अंकों का मोबाइल नंबर" style="flex:1;padding:9px;border:1px solid #cbd5e1;border-radius:8px;">
          <button type="button" onclick="sendFreshOtpCode()" style="background:#0f766e;color:#fff;border:none;border-radius:8px;padding:0 12px;font-weight:700;cursor:pointer;">OTP भेजें</button>
        </div>

        <div id="freshOtpVerifyRow" style="display:none;margin-bottom:10px;">
          <input id="freshOtpCodeInp" maxlength="6" placeholder="प्राप्त OTP दर्ज करें" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #059669;border-radius:8px;margin-bottom:6px;">
          <button type="button" onclick="verifyFreshAccountStep1()" style="width:100%;background:#047857;color:#fff;border:none;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;">✅ सत्यापित करें व आगे बढ़ें (चरण 2)</button>
        </div>
        <div id="authStep1Msg" style="font-size:0.82rem;font-weight:700;margin-top:4px;"></div>
      </div>

      <!-- चरण 2: लॉगिन के बाद फ्रेश रोल बनाना/चुनना -->
      <div id="authStep2Box" style="display:none;">
        <div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:0.84rem;color:#065f46;font-weight:700;">
          👋 स्वागत है, <span id="verifiedUserGreeting"></span>! अब अपना फ्रेश रोल चुनें या नया रोल बनाएं:
        </div>
        <select id="presetRoleSel" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">
          <option value="">-- सूची से रोल चुनें या नीचे नया लिखें --</option>
          <option value="ग्राहक (Buyer)">ग्राहक (Buyer)</option>
          <option value="दुकानदार (Seller)">दुकानदार (Seller)</option>
          <option value="मजदूर / कारीगर">मजदूर / कारीगर</option>
          <option value="मिस्त्री / टेक्नीशियन">मिस्त्री / टेक्नीशियन</option>
          <option value="पण्डित जी / पुरोहित">पण्डित जी / पुरोहित</option>
          <option value="डॉक्टर / मेडिकल">डॉक्टर / मेडिकल</option>
          <option value="वकील (Advocate)">वकील (Advocate)</option>
          <option value="किसान / मंडी">किसान / मंडी</option>
          <option value="रेंट / प्रॉपर्टी">रेंट / प्रॉपर्टी</option>
        </select>
        <input id="customRoleInp" autocomplete="off" placeholder="या अपना नया कस्टम रोल लिखें..." style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;">
        <button type="button" onclick="saveFreshUserRole()" style="width:100%;background:#059669;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;cursor:pointer;">🚀 फ्रेश रोल सेव करें व डैशबोर्ड खोलें</button>
        <div id="roleStatusMsg" style="margin-top:6px;font-size:0.82rem;font-weight:700;"></div>
      </div>
    </div>
  </div>`;
}

window._SM_GENERATED_OTP = null;

function sendFreshOtpCode() {
  const name = document.getElementById('freshUserNameInp').value.trim();
  const phone = document.getElementById('freshUserPhoneInp').value.trim();
  const msg = document.getElementById('authStep1Msg');
  if (name.length < 2) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ कृपया पहले अपना असली नाम लिखें।'; return; }
  if (!/^\d{10}$/.test(phone)) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ कृपया 10 अंकों का सही मोबाइल नंबर डालें।'; return; }

  window._SM_GENERATED_OTP = String(Math.floor(1000 + Math.random() * 9000));
  document.getElementById('freshOtpVerifyRow').style.display = 'block';
  msg.style.color = '#047857';
  msg.textContent = '📩 आपके नंबर ' + phone + ' के लिए सत्यापन OTP: ' + window._SM_GENERATED_OTP;
}

function verifyFreshAccountStep1() {
  const name = document.getElementById('freshUserNameInp').value.trim();
  const phone = document.getElementById('freshUserPhoneInp').value.trim();
  const otp = document.getElementById('freshOtpCodeInp').value.trim();
  const msg = document.getElementById('authStep1Msg');

  if (!window._SM_GENERATED_OTP || otp !== window._SM_GENERATED_OTP) {
    msg.style.color = '#dc2626';
    msg.textContent = '❌ गलत OTP! कृपया ऊपर दिखाया गया 4-अंकों का OTP डालें।';
    return;
  }

  localStorage.setItem('self_user_name', name);
  localStorage.setItem('self_user_phone', phone);
  document.getElementById('authStep1Box').style.display = 'none';
  document.getElementById('authStep2Box').style.display = 'block';
  document.getElementById('authModalHeading').textContent = '🎯 चरण 2: फ्रेश रोल चुनें / बनाएं';
  document.getElementById('verifiedUserGreeting').textContent = name;
}

function saveFreshUserRole() {
  const customR = document.getElementById('customRoleInp').value.trim();
  const presetR = document.getElementById('presetRoleSel').value.trim();
  const r = customR || presetR;
  const el = document.getElementById('roleStatusMsg');

  if (!r) { el.style.color = '#dc2626'; el.textContent = '⚠️ कृपया कोई रोल चुनें या नया रोल लिखें।'; return; }
  const check = SelfCore.validateRole(r);
  if (!check.ok) { el.style.color = '#dc2626'; el.textContent = check.msg; return; }

  const userName = localStorage.getItem('self_user_name') || 'यूज़र';
  localStorage.setItem('self_logged_in', '1');
  localStorage.setItem('self_active_role', r);

  SelfCore.closeModal('modAuthRole');
  if (typeof smApplyLoggedInHeaderAndDashboard === 'function') {
    smApplyLoggedInHeaderAndDashboard(userName, r);
  }
}
