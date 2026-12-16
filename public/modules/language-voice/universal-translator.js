function renderTranslatorModule() {
  const langs = [
    ['hi-IN','🇮🇳 हिंदी'],['en-IN','🇬🇧 English'],['pa-IN','ਪੰਜਾਬੀ'],['bn-IN','বাংলা'],
    ['mr-IN','मराठी'],['gu-IN','ગુજરાતી'],['ta-IN','தமிழ்'],['te-IN','తెలుగు'],
    ['ar-SA','🇸🇦 العربية'],['fr-FR','🇫🇷 Français'],['es-ES','🇪🇸 Español'],['de-DE','🇩🇪 Deutsch']
  ];
  return `
  <div id="modLangVoice" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.32);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;"><h3 style="margin:0;font-size:1rem;color:#fff;">🌐 लाइव भाषा व बोलकर सुनें गाइड</h3><button onclick="SelfCore.closeModal('modLangVoice')"  style="border:none;background:rgba(255,255,255,0.22);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        ${langs.map(l => `<button onclick="applyUniversalLang('${l[0]}','${l[1]}')" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-weight:700;cursor:pointer;">${l[1]}</button>`).join('')}
      </div>
      <button onclick="toggleTouchVoiceGuide()" style="width:100%;background:#0f766e;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">👆 टच करें और बोलकर सुनें (अनपढ़ यूज़र मोड चालू/बंद)</button>
    </div>
  </div>`;
}
function applyUniversalLang(code, label) {
  SelfCore.lang = code;
  localStorage.setItem('self_lang', code);
  localStorage.setItem('self_lang_name', label);
  const el = document.getElementById('hdrLangText');
  if (el) el.textContent = label;
  SelfCore.speak(label + ' चुनी गई है');
  SelfCore.closeModal('modLangVoice');
}
