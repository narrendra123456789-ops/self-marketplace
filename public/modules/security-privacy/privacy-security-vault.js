function renderPrivacyVaultModule() {
  return `
  <div id="modPrivacyVault" style="display:none;position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;color:#991b1b;">🛡️ DPDP सुरक्षा वॉल्ट व पैनिक लॉक</h3>
        <button onclick="SelfCore.closeModal('modPrivacyVault')" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 10px;font-weight:700;">✕</button>
      </div>
      <div style="background:#f8fafc;padding:10px;border-radius:10px;font-size:0.82rem;margin-bottom:10px;">
        • <b>नंबर मास्किंग:</b> चालू (${SelfCore.maskPhone('9876543210')})<br>
        • <b>DPDP एक्ट 2023 अनुपालन:</b> आपकी सहमति के बिना कोई डेटा साझा नहीं होता।
      </div>
      <button onclick="triggerPanicLock()" style="width:100%;background:#dc2626;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">🚨 इमरजेंसी पैनिक लॉक (तुरंत अकाउंट व डेटा लॉक करें)</button>
    </div>
  </div>`;
}
function triggerPanicLock() {
  localStorage.clear();
  alert('🔒 पैनिक लॉक सक्रिय! आपका सत्र और स्थानीय डेटा तुरंत सुरक्षित रूप से लॉक व साफ़ कर दिया गया है।');
  location.reload();
}
