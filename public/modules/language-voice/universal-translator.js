function renderTranslatorModule() {
  const langs = [
    ['hi','🇮🇳 हिंदी'],['en','🇬🇧 English'],['pa','ਪੰਜਾਬੀ'],['bn','বাংলা'],
    ['mr','मराठी'],['gu','ગુજરાતી'],['ta','தமிழ்'],['te','తెలుగు'],
    ['kn','ಕನ್ನಡ'],['ml','മലയാളം'],['ur','اردو'],['ar','🇸🇦 العربية'],
    ['fr','🇫🇷 Français'],['es','🇪🇸 Español'],['de','🇩🇪 Deutsch'],['ja','🇯🇵 日本語']
  ];
  return `
  <div id="modLangVoice" class="notranslate" translate="no" style="display:none;position:fixed;inset:0;background:rgba(6,95,70,0.28);backdrop-filter:blur(4px);z-index:9999;align-items:center;justify-content:center;padding:12px;">
    <div class="notranslate" translate="no" style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#065f46,#059669);color:#fff;padding:10px 14px;border-radius:12px;margin:-4px -4px 12px -4px;">
        <h3 style="margin:0;font-size:1rem;color:#fff;">🌐 अपनी भाषा चुनें / Select Language</h3>
        <button onclick="SelfCore.closeModal('modLangVoice')" style="border:none;background:rgba(255,255,255,0.24);color:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        ${langs.map(l => `<button class="notranslate" translate="no" onclick="applyOwnFullTranslate('${l[0]}','${l[1]}')" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-weight:700;cursor:pointer;">${l[1]}</button>`).join('')}
      </div>
      <button class="notranslate" translate="no" onclick="toggleTouchVoiceGuide()" style="width:100%;background:#047857;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">👆 टच करें और बोलकर सुनें (वॉइस गाइड)</button>
    </div>
  </div>`;
}

function applyOwnFullTranslate(langCode, label) {
  localStorage.setItem('self_lang', langCode);
  localStorage.setItem('self_lang_name', label);
  const el = document.getElementById('hdrLangText');
  if (el) el.textContent = label;

  const combo = document.querySelector('.goog-te-combo');
  if (combo) {
    combo.value = langCode;
    combo.dispatchEvent(new Event('change'));
  } else {
    document.cookie = 'googtrans=/hi/' + langCode + ';path=/';
    location.reload();
  }
  SelfCore.closeModal('modLangVoice');
}
