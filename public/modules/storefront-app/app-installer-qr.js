function renderStorefrontAppModule() {
  const siteUrl = location.origin;
  const qrSrc = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(siteUrl);
  return `
  <div id="modStoreApp" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.32);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;"><h3 style="margin:0;font-size:1rem;color:#fff;">📲 ऐप डाउनलोडर व 1-क्लिक वेबसाइट</h3><button onclick="SelfCore.closeModal('modStoreApp')"  style="border:none;background:rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button></div>
      <img src="${qrSrc}" alt="App QR" style="border:4px solid #e2e8f0;border-radius:12px;margin:6px auto;">
      <div style="font-size:0.78rem;color:#475569;margin-bottom:10px;">स्कैन करें और मोबाइल में ऐप इंस्टॉल करें</div>
      <input id="instantShopSlug" placeholder="अपनी दुकान का नाम लिखें (जैसे: Sharma-Kirana)" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">
      <button onclick="openInstantWebsite()" style="width:100%;background:#2563eb;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">🌐 1-क्लिक पर्सनल वेबसाइट खोलें</button>
    </div>
  </div>`;
}
