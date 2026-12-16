function renderStorefrontAppModule() {
  const siteUrl = location.origin;
  const qrSrc = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(siteUrl);
  return `
  <div id="modStoreApp" style="display:none;position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;color:#1e1b4b;">📲 ऐप डाउनलोडर व 1-क्लिक वेबसाइट</h3>
        <button onclick="SelfCore.closeModal('modStoreApp')" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 10px;font-weight:700;">✕</button>
      </div>
      <img src="${qrSrc}" alt="App QR" style="border:4px solid #e2e8f0;border-radius:12px;margin:6px auto;">
      <div style="font-size:0.78rem;color:#475569;margin-bottom:10px;">स्कैन करें और मोबाइल में ऐप इंस्टॉल करें</div>
      <input id="instantShopSlug" placeholder="अपनी दुकान का नाम लिखें (जैसे: Sharma-Kirana)" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;">
      <button onclick="openInstantWebsite()" style="width:100%;background:#2563eb;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">🌐 1-क्लिक पर्सनल वेबसाइट खोलें</button>
    </div>
  </div>`;
}
