const SM_DICT = {
  "en-IN": {
    "खोजें या बोलें...": "Search or speak...",
    "खोजें...": "Search...",
    "बोलें": "Speak",
    "सुनें": "Listen",
    "कैटेगरी": "Categories",
    "रोल/Passkey": "Role / Passkey",
    "2-4km घंटी": "2-4km Ring",
    "1-क्लिक वेबसाइट": "1-Click Website",
    "चैट/वीडियो": "Chat / Video",
    "DPDP सुरक्षा": "DPDP Security",
    "सीधे दुकानदार से जुड़ें!": "Connect Directly with Sellers!",
    "कारीगरों से सीधा संपर्क करें।": "Contact local workers & experts directly.",
    "सटे हुए उत्पाद + लाइव घड़ी व ऑटो-स्लाइडर": "Zero-Gap Products + Live Clock & Auto-Slider",
    "द सेल": "d Sale",
    "ब्राइडल लहंगा रेंटल": "Bridal Lehenga Rental",
    "ब्राइडल मेकअप व चोटी": "Bridal Makeup & Hair",
    "पूजा-पाठ पंडित व किट": "Puja Pandit & Kit",
    "बनारसी सिल्क साड़ी": "Banarasi Silk Saree",
    "दूल्हा शेरवानी रेंटल": "Groom Sherwani Rental",
    "ब्राइडल ज्वेलरी सेट": "Bridal Jewellery Set",
    "मजदूर": "Worker / Labour",
    "मिस्त्री": "Technician / Plumber",
    "डॉक्टर": "Doctor / Medical",
    "वकील": "Advocate / Lawyer",
    "किसान": "Farmer / Mandi",
    "बारात घर": "Banquet / Event Hall",
    "रेंट": "Rentals",
    "दुकानदार": "Seller / Store"
  },
  "pa-IN": { "खोजें या बोलें...": "ਖੋਜੋ ਜਾਂ ਬੋਲੋ...", "बोलें": "ਬੋਲੋ", "कैटेगरी": "ਕੈਟਾਗਰੀ", "रोल/Passkey": "ਰੋਲ/Passkey", "2-4km घंटी": "2-4km ਘੰਟੀ", "1-क्लिक वेबसाइट": "1-ਕਲਿੱਕ ਵੈੱਬਸਾਈਟ", "चैट/वीडियो": "ਚੈਟ/ਵੀਡੀਓ", "DPDP सुरक्षा": "DPDP ਸੁਰੱਖਿਆ" },
  "bn-IN": { "खोजें या बोलें...": "খুঁজুন বা বলুন...", "बोलें": "বলুন", "कैटेगरी": "ক্যাটাগরি", "रोल/Passkey": "রোল/Passkey", "2-4km घंटी": "2-4km ঘণ্টা", "1-क्लिक वेबसाइट": "১-ক্লিক ওয়েবসাইট", "चैट/वीडियो": "চ্যাট/ভিডিও", "DPDP सुरक्षा": "DPDP সুরক্ষা" },
  "ar-SA": { "खोजें या बोलें...": "ابحث أو تحدث...", "बोलें": "تحدث", "कैटेगरी": "الفئات", "रोल/Passkey": "الدور / Passkey", "2-4km घंटी": "جرس 2-4 كم", "1-क्लिक वेबसाइट": "موقع بنقرة واحدة", "चैट/वीडियो": "دردشة / فيديو", "DPDP सुरक्षा": "أمان DPDP" },
  "fr-FR": { "खोजें या बोलें...": "Rechercher ou parler...", "बोलें": "Parler", "कैटेगरी": "Catégories", "रोल/Passkey": "Rôle / Passkey", "2-4km घंटी": "Sonnerie 2-4km", "1-क्लिक वेबसाइट": "Site en 1-Clic", "चैट/वीडियो": "Chat / Vidéo", "DPDP सुरक्षा": "Sécurité DPDP" },
  "es-ES": { "खोजें या बोलें...": "Buscar o hablar...", "बोलें": "Hablar", "कैटेगरी": "Categorías", "रोल/Passkey": "Rol / Passkey", "2-4km घंटी": "Timbre 2-4km", "1-क्लिक वेबसाइट": "Web en 1-Clic", "चैट/वीडियो": "Chat / Video", "DPDP सुरक्षा": "Seguridad DPDP" }
};

function renderTranslatorModule() {
  const langs = [
    ['hi-IN','🇮🇳 हिंदी'],['en-IN','🇬🇧 English'],['pa-IN','ਪੰਜਾਬੀ'],['bn-IN','বাংলা'],
    ['mr-IN','मराठी'],['gu-IN','ગુજરાતી'],['ta-IN','தமிழ்'],['te-IN','తెలుగు'],
    ['ar-SA','🇸🇦 العربية'],['fr-FR','🇫🇷 Français'],['es-ES','🇪🇸 Español'],['de-DE','🇩🇪 Deutsch']
  ];
  return `
  <div id="modLangVoice" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.28);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">🌐 लाइव भाषा व बोलकर सुनें गाइड</h3>
        <button onclick="SelfCore.closeModal('modLangVoice')" style="border:none;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        ${langs.map(l => `<button onclick="applyUniversalLang('${l[0]}','${l[1]}')" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-weight:700;cursor:pointer;">${l[1]}</button>`).join('')}
      </div>
      <button onclick="toggleTouchVoiceGuide()" style="width:100%;background:#047857;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">👆 टच करें और बोलकर सुनें (वॉइस गाइड चालू/बंद)</button>
    </div>
  </div>`;
}

function translateDomToLang(code) {
  if (code === 'hi-IN') {
    document.querySelectorAll('[data-orig-hi]').forEach(el => {
      if (el.tagName === 'INPUT') el.placeholder = el.dataset.origHi;
      else el.textContent = el.dataset.origHi;
    });
    return;
  }
  const map = SM_DICT[code] || SM_DICT['en-IN'];
  document.querySelectorAll('input[placeholder]').forEach(inp => {
    if (!inp.dataset.origHi) inp.dataset.origHi = inp.placeholder;
    let val = inp.dataset.origHi;
    for (const [hi, tr] of Object.entries(map)) {
      if (val.includes(hi)) val = val.replaceAll(hi, tr);
    }
    inp.placeholder = val;
  });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const p = node.parentElement;
    if (!p || ['SCRIPT','STYLE'].includes(p.tagName)) continue;
    const cur = node.nodeValue;
    if (!cur || !cur.trim()) continue;
    if (!node._origText) node._origText = cur;
    let updated = node._origText;
    for (const [hi, tr] of Object.entries(map)) {
      if (updated.includes(hi)) updated = updated.replaceAll(hi, tr);
    }
    node.nodeValue = updated;
  }
}

function applyUniversalLang(code, label) {
  SelfCore.lang = code;
  localStorage.setItem('self_lang', code);
  localStorage.setItem('self_lang_name', label);
  const el = document.getElementById('hdrLangText');
  if (el) el.textContent = label;
  translateDomToLang(code);
  SelfCore.speak(code === 'en-IN' ? 'Language changed to English' : label + ' चुनी गई है');
  SelfCore.closeModal('modLangVoice');
}

window.addEventListener('DOMContentLoaded', () => {
  const savedCode = localStorage.getItem('self_lang');
  if (savedCode && savedCode !== 'hi-IN') setTimeout(() => translateDomToLang(savedCode), 300);
});
