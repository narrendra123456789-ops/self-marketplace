function renderAuthRoleModule() {
  return `
  <div id="modAuthRole" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.30);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">🔐 लॉगिन व अपनी भूमिका (Role) चुनें</h3>
        <button onclick="SelfCore.closeModal('modAuthRole')" style="border:none;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <button onclick="document.getElementById('loginVerifiedFlag').value='1';alert('✅ Face ID / फिंगरप्रिंट Passkey सत्यापित! अब नीचे अपना रोल चुनें।')" style="width:100%;background:#047857;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;margin-bottom:8px;cursor:pointer;">👆 Face ID / फिंगरप्रिंट Passkey से लॉगिन</button>
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <input id="demoPhoneInp" placeholder="मोबाइल नंबर (डेमो OTP: 1234)" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:8px;">
        <button onclick="document.getElementById('loginVerifiedFlag').value='1';alert('✅ डेमो OTP 1234 से लॉगिन सफल! अब अपना रोल चुनें।')" style="background:#0f766e;color:#fff;border:none;border-radius:8px;padding:0 12px;font-weight:700;cursor:pointer;">OTP</button>
      </div>
      <input type="hidden" id="loginVerifiedFlag" value="1">
      <div style="font-weight:700;font-size:0.84rem;margin-bottom:4px;">लॉगिन के बाद अपना पेशा / कस्टम रोल चुनें:</div>
      <select id="presetRoleSel" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:6px;">
        <option value="ग्राहक (Buyer)">ग्राहक (Buyer)</option>
        <option value="मजदूर">मजदूर / लेबर</option>
        <option value="मिस्त्री">मिस्त्री / प्लंबर / इलेक्ट्रीशियन</option>
        <option value="डॉक्टर">डॉक्टर / मेडिकल</option>
        <option value="वकील">वकील (Advocate)</option>
        <option value="किसान">किसान / मंडी</option>
        <option value="बारात घर">बारात घर / इवेंट</option>
        <option value="रेंट">रेंट / किराया</option>
        <option value="दुकानदार">दुकानदार (Seller)</option>
      </select>
      <input id="customRoleInp" placeholder="या अपना कस्टम रोल लिखें (अवैध रोल ब्लॉक रहेंगे)" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">
      <button onclick="saveUserRoleCheck()" style="width:100%;background:#059669;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">✅ लॉगिन पूरा करें व डैशबोर्ड खोलें</button>
      <div id="roleStatusMsg" style="margin-top:6px;font-size:0.82rem;font-weight:700;"></div>
    </div>
  </div>`;
}
function saveUserRoleCheck() {
  const r = document.getElementById('customRoleInp').value.trim() || document.getElementById('presetRoleSel').value;
  const check = SelfCore.validateRole(r);
  const el = document.getElementById('roleStatusMsg');
  if (!check.ok) { el.style.color = '#dc2626'; el.textContent = check.msg; SelfCore.speak(check.msg); return; }
  localStorage.setItem('self_logged_in', '1');
  localStorage.setItem('self_active_role', r);
  SelfCore.closeModal('modAuthRole');
  if (typeof smShowUserDashboard === 'function') smShowUserDashboard(r);
  SelfCore.speak(r + ' डैशबोर्ड खुल गया है');
}
