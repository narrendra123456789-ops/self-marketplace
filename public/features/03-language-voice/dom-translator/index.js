(function() {
  const DICT = {
    ja: {
      'बोलें': '話す', 'कैटेगरी': 'カテゴリー', 'सुनें': '聞く',
      'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!': '結婚式レンタル・パーラー・プージャキット＆地域サービス配信中！',
      'किसी भी कार्ड पर क्लिक कर Zoom In / Out करें': 'カードをクリックして拡大・縮小',
      'ऑटो-स्लाइडर': 'オートスライダー',
      'ब्राइडल लहंगा रेंटल (4d सेल)': 'ブライダルレヘンガレンタル (4日間セール)',
      'ब्राइडल मेकअप व चोटी': 'ブライダルメイク＆ヘアセット',
      'पूजा-पाठ पंडित व किट': 'プージャ司祭＆儀式キット',
      'कश्मीरी गर्म शॉल': 'カシミール暖かいショール',
      'बनारसी सिल्क साड़ी': 'バナラシシルクサリー',
      'दूल्हा शेरवानी रेंटल': '新郎シェルワニレンタル',
      'Buy': '購入'
    },
    gu: {
      'बोलें': 'બોલો', 'कैटेगरी': 'કેટેગરી', 'सुनें': 'સાંભળો',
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
    en: {
      'बोलें': 'Speak', 'कैटेगरी': 'Categories', 'सुनें': 'Listen',
      'शादी रेंटल, पार्लर, पूजा किट व स्थानीय सेवाएँ लाइव!': 'Wedding Rentals, Parlor, Puja Kits & Local Services Live!',
      'किसी भी कार्ड पर क्लिक कर Zoom In / Out करें': 'Click any card to Zoom In / Out',
      'ब्राइडल लहंगा रेंटल (4d सेल)': 'Bridal Lehenga Rental (4d Sale)',
      'ब्राइडल मेकअप व चोटी': 'Bridal Makeup & Hair',
      'पूजा-पाठ पंडित व किट': 'Puja Pandit & Kit',
      'कश्मीरी गर्म शॉल': 'Kashmiri Warm Shawl',
      'बनारसी सिल्क साड़ी': 'Banarasi Silk Saree',
      'दूल्हा शेरवानी रेंटल': 'Groom Sherwani Rental'
    }
  };
  setInterval(() => {
    const saved = (localStorage.getItem('self_lang') || '').toLowerCase();
    const hdr = document.getElementById('hdrLangText');
    const txt = hdr ? hdr.textContent : '';
    const lang = saved && saved !== 'hi' ? saved.slice(0, 2) : (txt.includes('日本語') ? 'ja' : txt.includes('ગુજરાતી') ? 'gu' : txt.includes('English') ? 'en' : 'hi');
    const map = DICT[lang];
    if (!map) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let n;
    while ((n = w.nextNode())) {
      if (n.parentElement && n.parentElement.closest('#modLangVoice, .notranslate')) continue;
      let v = n.nodeValue;
      for (const [k, rep] of Object.entries(map)) { if (v.includes(k)) v = v.split(k).join(rep); }
      if (v !== n.nodeValue) n.nodeValue = v;
    }
  }, 800);
})();
