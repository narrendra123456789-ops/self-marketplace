
  function googleTranslateElementInit() {
    new google.translate.TranslateElement({
      pageLanguage: "hi",
      includedLanguages: "hi,en,gu,pa,mr,bn,ta,te,ur,ja,ar,es,fr",
      autoDisplay: false
    }, "google_translate_element");
  }

  function triggerGoogleTranslate(code) {
    localStorage.setItem("self_lang", code);
    if (code === "hi") {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      location.reload();
      return;
    }
    document.cookie = "googtrans=/hi/" + code + "; path=/";
    const sel = document.querySelector(".goog-te-combo");
    if (sel) {
      sel.value = code;
      sel.dispatchEvent(new Event("change"));
    } else {
      location.reload();
    }
  }

  setInterval(function() {
    // Google की ऊपर वाली काली पट्टी व टूलटिप को हमेशा छुपाए रखें
    document.body.style.top = "0px";
    document.querySelectorAll("iframe.skiptranslate, .goog-te-banner-frame").forEach(function(el) {
      el.style.display = "none";
    });

    // यदि पहले से भाषा चुनी है और अभी तक लागू नहीं हुई, तो तुरंत लागू करें
    const saved = (localStorage.getItem("self_lang") || "").slice(0, 2);
    const sel = document.querySelector(".goog-te-combo");
    if (saved && saved !== "hi" && sel && sel.value !== saved) {
      sel.value = saved;
      sel.dispatchEvent(new Event("change"));
    }

    // भाषा पॉपअप के हर बटन को सीधे Google Translate से जोड़ें
    document.querySelectorAll("#sm-lang-picker button, #modLangVoice button").forEach(function(btn) {
      if (btn.dataset.gtBound) return;
      const t = btn.textContent || "";
      const map = {
        "English": "en", "ગુજરાતી": "gu", "ਪੰਜਾਬੀ": "pa", "मराठी": "mr",
        "বাংলা": "bn", "தமிழ்": "ta", "తెలుగు": "te", "اردو": "ur",
        "日本語": "ja", "العربية": "ar", "Español": "es", "Français": "fr", "हिंदी": "hi"
      };
      for (const [label, code] of Object.entries(map)) {
        if (t.includes(label)) {
          btn.dataset.gtBound = "1";
          btn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            const p = document.getElementById("sm-lang-picker");
            if (p) p.style.display = "none";
            triggerGoogleTranslate(code);
          };
        }
      }
    });
  }, 500);
