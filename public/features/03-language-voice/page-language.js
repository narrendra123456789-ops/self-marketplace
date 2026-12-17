
  window.APP_LANG_CODE = localStorage.getItem('self_lang_code') || 'hi-IN';
  function openLangModal() { document.getElementById('langModal').style.display = 'flex'; }
  function openAiReturnModal() {
    document.getElementById('aiReturnModal').style.display = 'flex';
    const k = localStorage.getItem('self_gemini_key');
    if (k) document.getElementById('userGeminiKey').value = k;
  }
  function setAppLang(code, label, searchPh, speakTxt, listenTxt) {
    window.APP_LANG_CODE = code;
    localStorage.setItem('self_lang_code', code);
    localStorage.setItem('self_lang_label', label);
    const lbl = document.getElementById('curLangLbl');
    if (lbl) lbl.textContent = label;
    const inp = document.querySelector('.search-cluster input');
    if (inp) inp.placeholder = searchPh;
    document.querySelectorAll('button').forEach(b => {
      if (b.dataset.role === 'speak' || /बोलें|Speak|बोला|બોલો|ਬੋਲੋ|বলুন|பேசு|మాట్లాడండి|Hablar|Parler|Sprechen|تحدث|Говорить|話す|말하기|说话|Falar|Konuş|Bicara/.test(b.textContent)) {
        b.dataset.role = 'speak'; b.innerHTML = '🎙️ ' + speakTxt;
      }
      if (b.dataset.role === 'listen' || /सुनें|Listen|ऐका|સાંભળો|ਸੁਣੋ|শুনুন|கேள்|వినండి|Escuchar|Écouter|Hören|استمع|Слушать|聞く|듣기|听|Ouvir|Dinle|Dengar/.test(b.textContent)) {
        b.dataset.role = 'listen'; b.innerHTML = '🔊 ' + listenTxt;
      }
    });
    document.getElementById('langModal').style.display = 'none';
  }
  function saveGeminiKey() {
    const k = document.getElementById('userGeminiKey').value.trim();
    if (!k) return alert('कृपया अपनी Gemini API Key पेस्ट करें।');
    localStorage.setItem('self_gemini_key', k);
    alert('✅ आपकी Gemini API Key सुरक्षित सेव हो गई है!');
  }
  async function askUserGemini() {
    const k = localStorage.getItem('self_gemini_key') || document.getElementById('userGeminiKey').value.trim();
    const q = document.getElementById('aiPromptInp').value.trim();
    const box = document.getElementById('aiReplyBox');
    if (!k) return alert('पहले ऊपर अपनी Gemini API Key सेव करें।');
    if (!q) return alert('कृपया अपना प्रश्न या विवरण लिखें।');
    box.style.display = 'block';
    box.textContent = '⏳ AI जवाब तैयार कर रहा है...';
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(k), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: q }] }] })
      });
      const data = await res.json();
      box.textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Key या नेटवर्क की जाँच करें।';
    } catch (e) {
      box.textContent = 'त्रुटि: ' + e.message;
    }
  }
  function submitVideoProof() {
    const oid = document.getElementById('orderVideoId').value.trim() || 'ORD-NEW';
    const role = document.getElementById('videoRoleType').value;
    const f = document.getElementById('videoProofFile').files[0];
    if (!f) return alert('कृपया पहले पैकिंग या अनबॉक्सिंग वीडियो चुनें।');
    document.getElementById('videoProofStatus').textContent = '✅ ' + oid + ' के लिए ' + role + ' (' + f.name + ') रिकॉर्ड हो गया!';
  }
  window.addEventListener('DOMContentLoaded', () => {
    const savedLbl = localStorage.getItem('self_lang_label');
    if (savedLbl && document.getElementById('curLangLbl')) document.getElementById('curLangLbl').textContent = savedLbl;
  });
