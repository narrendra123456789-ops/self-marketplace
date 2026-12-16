(function() {
  const LANGS = [
    { code: 'hi', label: '🇮🇳 हिंदी' },
    { code: 'en', label: '🇬🇧 English' },
    { code: 'gu', label: '🇮🇳 ગુજરાતી' },
    { code: 'pa', label: '🇮🇳 ਪੰਜਾਬੀ' },
    { code: 'mr', label: '🇮🇳 मराठी' },
    { code: 'bn', label: '🇮🇳 বাংলা' },
    { code: 'ta', label: '🇮🇳 தமிழ்' },
    { code: 'te', label: '🇮🇳 తెలుగు' },
    { code: 'ur', label: '🇮🇳 اردو' },
    { code: 'ja', label: '🇯🇵 日本語' },
    { code: 'ar', label: '🇦🇪 العربية' },
    { code: 'es', label: '🇪🇸 Español' },
    { code: 'fr', label: '🇫🇷 Français' }
  ];

  const DICT = {
    en: {
      'बोलें': 'Speak', 'कैटेगरी': 'Categories', 'सुनें': 'Listen', 'हिंदी': 'English',
      'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!': 'Wedding Rentals, Parlor, Puja Kits & Local Services Live!',
      'बोलकर खोजें या आवाज़ में सुनें — हर दुकानदार की लाइव घड़ी सेल के साथ।': 'Search by voice or listen — with live shopkeeper clock sales.',
      'किसी भी कार्ड पर क्लिक कर Zoom In / Out करें': 'Click any card to Zoom In / Out',
      'ऑटो-स्लाइडर': 'Auto-Slider',
      'ब्राइडल लहंगा रेंटल (4d सेल)': 'Bridal Lehenga Rental (4d Sale)',
      'ब्राइडल मेकअप व चोटी': 'Bridal Makeup & Hair',
      'पूजा-पाठ पंडित व किट': 'Puja Pandit & Kit',
      'कश्मीरी गर्म शॉल': 'Kashmiri Warm Shawl',
      'बनारसी सिल्क साड़ी': 'Banarasi Silk Saree',
      'दूल्हा शेरवानी रेंटल': 'Groom Sherwani Rental'
    },
    gu: {
      'बोलें': 'બોલો', 'कैटेगरी': 'કેટેગરી', 'सुनें': 'સાંભળો', 'हिंदी': 'ગુજરાતી',
      'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!': 'લગ્ન રેન્ટલ, પાર્લર, પૂજા કિટ અને સ્થાનિક સેવાઓ લાઇવ!',
      'किसी भी कार्ड पर क्लिक कर Zoom In / Out करें': 'કોઈપણ કાર્ડ પર ક્લિક કરીને Zoom In / Out કરો',
      'ब्राइडल लहंगा रेंटल (4d सेल)': 'બ્રાઇડલ લહેંગા રેન્ટલ (4d સેલ)',
      'ब्राइडल मेकअप व चोटी': 'બ્રાઇડલ મેકઅપ અને ચોટી',
      'पूजा-पाठ पंडित व किट': 'પૂજા-પાઠ પંડિત અને કિટ',
      'कश्मीरी गर्म शॉल': 'કાશ્મીરી ગરમ શાલ',
      'बनारसी सिल्क साड़ी': 'બનારસી સિલ્ક સાડી',
      'दूल्हा शेरवानी रेंटल': 'વરરાજા શેરવાની રેન્ટલ',
      'Buy': 'ખરીદો'
    },
    ja: {
      'बोलें': '話す', 'कैटेगरी': 'カテゴリー', 'सुनें': '聞く', 'हिंदी': '日本語',
      'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!': '結婚式レンタル・パーラー・プージャキット＆地域サービス配信中！',
      'किसी भी कार्ड पर क्लिक कर Zoom In / Out करें': 'カードをクリックして拡大・縮小',
      'ब्राइडल लहंगा रेंटल (4d सेल)': 'ブライダルレヘンガレンタル (4日間セール)',
      'ब्राइडल मेकअप व चोटी': 'ブライダルメイク＆ヘアセット',
      'पूजा-पाठ पंडित व किट': 'プージャ司祭＆儀式キット',
      'कश्मीरी गर्म शॉल': 'カシミール暖かいショール',
      'बनारसी सिल्क साड़ी': 'バナラシシルクサリー',
      'दूल्हा शेरवानी रेंटल': '新郎シェルワニレンタル',
      'Buy': '購入'
    }
  };

  function openLangPicker() {
    let box = document.getElementById('sm-lang-picker');
    if (box) { box.style.display = 'flex'; return; }
    box = document.createElement('div');
    box.id = 'sm-lang-picker';
    box.className = 'notranslate';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:99999;display:flex;align-items:center;justify-content:center;';
    const inner = document.createElement('div');
    inner.style.cssText = 'background:#fff;padding:18px;border-radius:12px;max-width:360px;width:90%;display:grid;grid-template-columns:1fr 1fr;gap:8px;';
    LANGS.forEach(l => {
      const b = document.createElement('button');
      b.textContent = l.label;
      b.style.cssText = 'padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-weight:600;cursor:pointer;background:#f8fafc;';
      b.onclick = () => {
        localStorage.setItem('self_lang', l.code);
        box.style.display = 'none';
        location.reload();
      };
      inner.appendChild(b);
    });
    const close = document.createElement('button');
    close.textContent = '✕ Close';
    close.style.cssText = 'grid-column:span 2;padding:8px;background:#ef4444;color:#fff;border:none;border-radius:8px;cursor:pointer;';
    close.onclick = () => box.style.display = 'none';
    inner.appendChild(close);
    box.appendChild(inner);
    document.body.appendChild(box);
  }

  function bindHeaderButtons() {
    document.querySelectorAll('header button, nav button').forEach(btn => {
      const t = (btn.textContent || '').trim();
      if (/हिंदी|English|ગુજરાતી|ਪੰਜਾਬੀ|मराठी|বাংলা|தமிழ்|తెలుగు|اردو|日本語|العربية|Español|Français/.test(t) || btn.id === 'btnLangVoice') {
        btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openLangPicker(); };
      }
    });
  }

  function translateNow() {
    bindHeaderButtons();
    const lang = (localStorage.getItem('self_lang') || 'hi').toLowerCase();
    const map = DICT[lang];
    if (!map) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let n;
    while ((n = w.nextNode())) {
      if (n.parentElement && n.parentElement.closest('#sm-lang-picker, #modLangVoice, .notranslate')) continue;
      let v = n.nodeValue;
      for (const [k, rep] of Object.entries(map)) { if (v.includes(k)) v = v.split(k).join(rep); }
      if (v !== n.nodeValue) n.nodeValue = v;
    }
  }

  setInterval(translateNow, 700);
})();
