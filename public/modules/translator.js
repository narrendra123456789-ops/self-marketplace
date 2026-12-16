// Module 4: Translator Module (Part 1 - public/modules/translator.js)
module.exports = {
  languages: [
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語 (Japanese)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml', name: 'മലയാളം (Malayalam)' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' },
    { code: 'ur', name: 'اردو (Urdu)' },
    { code: 'as', name: 'অসমীয়া (Assamese)' },
    { code: 'sa', name: 'संस्कृतम् (Sanskrit)' },
    { code: 'ne', name: 'नेपाली (Nepali)' }
  ],
  dictionary: {
    en: {
      "खोजें या बोलें...": "Search or speak...",
      "🎙️ बोलें": "🎙️ Speak",
      "📂 कैटेगरी ▾": "📂 Categories ▾",
      "🔊 सुनें": "🔊 Listen",
      "🔑 Login": "🔑 Login",
      "निःशुल्क दुकानदार ऑफ़र": "Free Seller Offer",
      "भारत का अपना सीधा सुपर-बाज़ार — 0% कमीशन!": "India's Direct Super-Market — 0% Commission!",
      "नज़दीकी दुकानदार, रेंटल हब, स्टूडियो और कारीगरों से सीधा संपर्क करें।": "Connect directly with local shopkeepers, rental hubs, studios, and artisans.",
      "शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!": "Wedding rentals, parlours, puja kits & local services live!",
      "बोलकर खोजें या आवाज़ में सुनें — हर दुकानदार की लाइव घड़ी सेल के साथ।": "Search by voice or listen — every shop live with clock sale.",
      "⚡ लाइव फ्लैश सेल स्लाइडर (8 आपस में सटे हुए उत्पाद + लाइव घड़ी व ऑटो-स्लाइडर)": "⚡ Live Flash Sale Slider (8 Touching Products + Live Clock)",
      "किसी भी कार्ड पर क्लिक कर Zoom In / Out करें": "Click any card to Zoom In / Out",
      "दुकानदार कंट्रोल पैनल": "Seller Control Panel",
      "⚡ लाइव घड़ी वाली सेल लगाएं (2h / 1d / 4d)": "⚡ Launch Live Clock Sale (2h / 1d / 4d)",
      "प्रोडक्ट का नाम (उदा. स्मार्ट LED टीवी)": "Product Name (e.g. Smart LED TV)",
      "सेल कीमत ₹": "Sale Price ₹",
      "असली MRP ₹": "Original MRP ₹",
      "🚀 सेल शुरू करें": "🚀 Launch Sale",
      "📢 सबसे ऊपर निःशुल्क ऑफ़र पट्टी में प्रचार भेजें": "📢 Broadcast Free Offer Strip",
      "🏪 दुकान का सीधा वेब लिंक व QR कोड बनाएं": "🏪 Create Direct Store Web Link & QR",
      "मेरी दुकान का QR व लिंक बनाएं": "Generate Store QR & Link",
      "🛒 Buy": "🛒 Buy",
      "ब्राइडल मेकअप व चोटी": "Bridal Makeup & Hairdo",
      "पूजा-पाठ पंडित व किट": "Puja Pandit & Kit",
      "कश्मीरी गर्म शॉल": "Kashmiri Warm Shawl",
      "बनारसी सिल्क साड़ी": "Banarasi Silk Saree",
      "दूल्हा शेरवानी रेंटल": "Groom Sherwani Rental",
      "ब्राइडल लहंगा रेंटल": "Bridal Lehenga Rental",
      "शुद्ध राशन व दाल किट": "Pure Ration & Dal Kit",
      "आपातकालीन एम्बुलेंस": "Emergency Ambulance"
    }
  },

  renderModal: function() {
    return `
      <div id="modLangVoice" class="notranslate" translate="no" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.35);backdrop-filter:blur(4px);z-index:10002;align-items:center;justify-content:center;padding:12px;">
        <div class="notranslate" translate="no" style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,0.25);">
          <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;">
            <h3 style="margin:0;font-size:1rem;color:#fff;">🌐 भाषा चुनें (16+ स्वदेशी भाषाएँ)</h3>
            <button onclick="SelfTranslator.close()" style="border:none;background:rgba(255,255,255,0.24);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;max-height:300px;overflow-y:auto;margin-bottom:12px;">
            ${this.languages.map(l => `
              <button onclick="SelfTranslator.setLanguage('${l.code}', '${l.name.split(' ')[0]}')" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;text-align:left;font-weight:700;font-size:0.850rem;cursor:pointer;color:#065f46;" onmouseover="this.style.background='#dcfce7'" onmouseout="this.style.background='#f8fafc'">
                ${l.name}
              </button>
            `).join('')}
          </div>
          <button onclick="SelfTranslator.close()" style="width:100%;background:#065f46;color:#facc15;border:none;border-radius:8px;padding:8px;font-weight:800;cursor:pointer;">बंद करें (Close)</button>
        </div>
      </div>
    `;
  },
  open: function() {
    const m = document.getElementById('modLangVoice');
    if (m) m.style.display = 'flex';
  },
  close: function() {
    const m = document.getElementById('modLangVoice');
    if (m) m.style.display = 'none';
  },
  setLanguage: function(code, label) {
    const hdr = document.getElementById('hdrLangText');
    if (hdr) hdr.textContent = label;
    if (typeof toast === 'function') toast(`🌐 भाषा बदली: ${label}`);
    this.close();
  }
};
