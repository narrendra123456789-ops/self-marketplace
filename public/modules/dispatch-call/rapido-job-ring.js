function renderRapidoRingModule() {
  return `
  <div id="modRapidoRing" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.32);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;"><h3 style="margin:0;font-size:1rem;color:#fff;">🔔 2–4 किमी "First-Accept" कॉल घंटी</h3><button onclick="SelfCore.closeModal('modRapidoRing')"  style="border:none;background:rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button></div>
      <p style="font-size:0.82rem;color:#475569;margin-top:0;">आपके 2–4 किमी दायरे में मौजूद सटीक पेशेवरों (मजदूर, मिस्त्री, डॉक्टर, वकील आदि) को एक साथ लाइव रिंग जाएगी—जो पहले स्वीकार करेगा, बुकिंग उसकी!</p>
      <select id="ringProfSel" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">
        <option>मजदूर (2–4 किमी रेंज)</option><option>मिस्त्री / इलेक्ट्रीशियन (2–4 किमी रेंज)</option>
        <option>डॉक्टर / इमरजेंसी विज़िट</option><option>वकील / तत्काल सलाह</option><option>किराया वाहन / रेंट</option>
      </select>
      <button onclick="triggerRapidoRing()" style="width:100%;background:#d97706;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">📢 2–4 किमी में लाइव घंटी बजाएं</button>
      <div id="ringLiveBox" style="margin-top:10px;padding:10px;background:#fffbeb;border-radius:10px;font-size:0.82rem;display:none;"></div>
    </div>
  </div>`;
}
function triggerRapidoRing() {
  const prof = document.getElementById('ringProfSel').value;
  const box = document.getElementById('ringLiveBox');
  box.style.display = 'block';
  box.innerHTML = `⏳ <b>${prof}</b> को 2–4 किमी दायरे में रिंग भेजी जा रही है...`;
  SelfCore.speak('आपके नज़दीकी दो से चार किलोमीटर दायरे में घंटी भेजी जा रही है');
  setTimeout(() => {
    box.innerHTML = `✅ <b>First-Accept मिल गया!</b> रमेश कुमार (दूरी: 2.3 किमी) ने आपका काम स्वीकार कर लिया है। सुरक्षित कॉल: <b>${SelfCore.maskPhone('9811223344')}</b>`;
  }, 1500);
}
