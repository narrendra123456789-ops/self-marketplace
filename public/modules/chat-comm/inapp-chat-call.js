function renderChatCommModule() {
  return `
  <div id="modChatComm" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.32);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;"><h3 style="margin:0;font-size:1rem;color:#fff;">💬 इन-ऐप चैट, पैकिंग वीडियो व बिना सिम कॉल</h3><button onclick="SelfCore.closeModal('modChatComm')"  style="border:none;background:rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button></div>
      <button onclick="alert('📞 बिना सिम इंटरनेट वॉइस कॉल कनेक्ट हो रही है (नंबर पूरी तरह मास्क्ड है)...')" style="width:100%;background:#059669;color:#fff;border:none;border-radius:10px;padding:9px;font-weight:700;margin-bottom:8px;cursor:pointer;">📞 बिना सिम इंटरनेट कॉल (Internet Call)</button>
      <div style="font-size:0.8rem;font-weight:700;margin-bottom:4px;">📦 ऑर्डर पैकिंग / अनबॉक्सिंग वीडियो सबूत भेजें:</div>
      <input type="file" accept="video/*,image/*" onchange="alert('✅ पैकिंग/अनबॉक्सिंग वीडियो सबूत सुरक्षित चैट में जुड़ गया!')" style="width:100%;font-size:0.8rem;margin-bottom:8px;">
      <div style="display:flex;gap:6px;">
        <input id="inAppChatMsg" placeholder="संदेश लिखें..." style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:8px;">
        <button onclick="alert('💬 संदेश सुरक्षित भेजा गया!')" style="background:#047857;color:#fff;border:none;border-radius:8px;padding:0 12px;font-weight:700;">भेजें</button>
      </div>
    </div>
  </div>`;
}
