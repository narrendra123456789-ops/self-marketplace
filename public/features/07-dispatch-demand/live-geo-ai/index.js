(function() {
  const state = {
    authenticated: false,
    sharing: false,
    watchId: null,
    position: null,
    userId: '',
    shareToken: '',
    lastSentAt: 0,
    updateTimer: null,
    nearbyTimer: null,
    recognition: null
  };

  const style = document.createElement('style');
  style.id = 'sm-geo-ai-styles';
  style.textContent = `
    #smGeoAiModal { position:fixed; inset:0; z-index:10020; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(20,83,45,.38); }
    #smGeoAiModal.open { display:flex; }
    .sm-geo-ai-dialog { width:min(560px,100%); max-height:92vh; overflow:auto; padding:16px; border:1px solid #bbf7d0; border-radius:16px; background:#fff; color:#166534; box-shadow:0 20px 50px rgba(22,101,52,.2); }
    .sm-geo-ai-head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px; }
    .sm-geo-ai-head h2 { margin:0; font-size:1.08rem; color:#166534; }
    .sm-geo-ai-close { border:0; border-radius:8px; padding:6px 10px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-geo-ai-note { margin:8px 0 12px; padding:9px 10px; border-radius:9px; background:#f0fdf4; color:#166534; font-size:.8rem; line-height:1.45; }
    .sm-geo-ai-controls { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .sm-geo-ai-control { min-width:0; width:100%; padding:9px; border:1px solid #bbf7d0; border-radius:8px; background:#fff; color:#166534; }
    .sm-geo-ai-primary { width:100%; margin:0 0 8px; padding:10px 12px; border:0; border-radius:9px; background:#166534; color:#fff; font-weight:900; cursor:pointer; }
    .sm-geo-ai-secondary { padding:8px 11px; border:1px solid #bbf7d0; border-radius:9px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-geo-ai-status { min-height:1.25em; margin:4px 0 8px; color:#166534; font-size:.82rem; }
    .sm-geo-ai-list { display:grid; gap:6px; max-height:150px; overflow:auto; margin:0; padding:0; list-style:none; }
    .sm-geo-ai-list li { padding:8px 10px; border:1px solid #dcfce7; border-radius:8px; background:#f0fdf4; font-size:.82rem; }
    .sm-geo-ai-section-title { margin:12px 0 6px; font-size:.92rem; color:#166534; }
    .sm-geo-ai-question { display:flex; gap:7px; margin-top:7px; }
    .sm-geo-ai-question input { flex:1; min-width:0; padding:9px; border:1px solid #bbf7d0; border-radius:8px; color:#166534; }
    .sm-geo-ai-answer { min-height:1.3em; margin-top:8px; padding:9px; border-radius:8px; background:#f0fdf4; color:#166534; font-size:.86rem; line-height:1.45; white-space:pre-wrap; }
    @media (max-width:420px) { .sm-geo-ai-controls { grid-template-columns:1fr; } .sm-geo-ai-question { flex-wrap:wrap; } .sm-geo-ai-question input { flex-basis:100%; } }
  `;
  if (!document.getElementById(style.id)) document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'smGeoAiModal';
  modal.innerHTML = `
    <section class="sm-geo-ai-dialog" role="dialog" aria-modal="true" aria-labelledby="smGeoAiTitle">
      <div class="sm-geo-ai-head">
        <h2 id="smGeoAiTitle">लाइव लोकेशन व AI सहायक</h2>
        <button type="button" class="sm-geo-ai-close" data-geo-close aria-label="बंद करें">बंद करें</button>
      </div>
      <p class="sm-geo-ai-note">लोकेशन साझा करना आपकी पसंद है। चालू रहने पर ही आपकी लोकेशन भेजी जाएगी; 5 मिनट में अपने-आप समाप्त होती है। पास के लोगों को आपका नाम, रोल और दूरी दिखेगी—सटीक निर्देशांक नहीं।</p>
      <button type="button" id="smGeoAiToggle" class="sm-geo-ai-primary">लाइव लोकेशन चालू करें</button>
      <div id="smGeoAiStatus" class="sm-geo-ai-status" role="status">लोकेशन साझा करना बंद है।</div>
      <div class="sm-geo-ai-controls">
        <label>दायरा
          <select id="smGeoAiRadius" class="sm-geo-ai-control">
            <option value="2">2 km</option><option value="4" selected>4 km</option>
          </select>
        </label>
        <label>किसे खोजें
          <select id="smGeoAiRole" class="sm-geo-ai-control">
            <option value="सभी सेवाएँ">सभी सेवाएँ</option>
            <option value="राइडर / डिलीवरी">राइडर / डिलीवरी</option>
            <option value="दुकानदार">दुकानदार</option>
            <option value="डॉक्टर / एम्बुलेंस">डॉक्टर / एम्बुलेंस</option>
            <option value="मैकेनिक / मिस्त्री">मैकेनिक / मिस्त्री</option>
            <option value="पंडित जी / पूजा-पाठ">पंडित जी / पूजा-पाठ</option>
            <option value="इलेक्ट्रीशियन / प्लंबर">इलेक्ट्रीशियन / प्लंबर</option>
            <option value="अन्य सेवा">अन्य सेवा</option>
          </select>
        </label>
      </div>
      <h3 class="sm-geo-ai-section-title">पास के लोग / सेवा प्रदाता</h3>
      <ul id="smGeoAiNearby" class="sm-geo-ai-list" aria-live="polite">
        <li>पास के लोगों को देखने के लिए लाइव लोकेशन चालू करें।</li>
      </ul>
      <h3 class="sm-geo-ai-section-title">आवाज़ या लिखकर पूछें</h3>
      <form id="smGeoAiQuestionForm">
        <div class="sm-geo-ai-question">
          <input id="smGeoAiQuestion" maxlength="500" placeholder="जैसे: 2 km में कोई राइडर है?" autocomplete="off">
          <button type="button" id="smGeoAiVoice" class="sm-geo-ai-secondary" aria-label="सवाल बोलें">🎙️ बोलें</button>
          <button type="submit" class="sm-geo-ai-secondary">पूछें</button>
        </div>
      </form>
      <div id="smGeoAiAnswer" class="sm-geo-ai-answer" role="status" aria-live="polite"></div>
    </section>
  `;
  document.body.appendChild(modal);

  const byId = id => document.getElementById(id);
  const status = message => { byId('smGeoAiStatus').textContent = message; };
  const makeId = () => {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    } catch (error) {
      console.warn('Secure random ID generation is unavailable.', error);
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  };
  function getUserId() {
    if (state.userId) return state.userId;
    try {
      state.userId = sessionStorage.getItem('self_live_geo_session') || makeId();
      sessionStorage.setItem('self_live_geo_session', state.userId);
    } catch (error) {
      console.warn('Session storage is unavailable for live-location identity.', error);
      state.userId = makeId();
    }
    return state.userId;
  }
  function getShareToken() {
    if (state.shareToken) return state.shareToken;
    try {
      state.shareToken = sessionStorage.getItem('self_live_geo_token') || '';
    } catch (error) {
      console.warn('Session storage is unavailable for live-location access.', error);
    }
    return state.shareToken;
  }
  function renewShareSession() {
    state.userId = makeId();
    state.shareToken = '';
    try {
      sessionStorage.setItem('self_live_geo_session', state.userId);
      sessionStorage.removeItem('self_live_geo_token');
    } catch (error) {
      console.warn('Unable to renew the live-location session in session storage.', error);
    }
  }
  function getIdentity() {
    return {
      name: localStorage.getItem('self_user_name') || 'यूज़र',
      role: localStorage.getItem('self_active_role') || 'यूज़र'
    };
  }
  function setAuthenticated(authenticated) {
    state.authenticated = !!authenticated;
    const headerButton = byId('smGeoAiHeaderTrigger');
    if (headerButton) headerButton.hidden = !state.authenticated;
    if (!state.authenticated) {
      stopSharing();
      close();
    }
  }
  function showOpenError() {
    if (!state.authenticated) {
      if (typeof window.openLoginModal === 'function') window.openLoginModal();
      else if (typeof window.toast === 'function') window.toast('पहले लॉग इन करें।');
      return true;
    }
    return false;
  }
  function open(options) {
    if (showOpenError()) return;
    modal.classList.add('open');
    const voiceButton = byId('smGeoAiVoice');
    voiceButton.focus();
    if (state.position) refreshNearby();
    if (options && options.listen) startVoiceRecognition();
  }
  function close() {
    modal.classList.remove('open');
    if (state.nearbyTimer) clearInterval(state.nearbyTimer);
    state.nearbyTimer = null;
    if (state.recognition) {
      state.recognition.stop();
      state.recognition = null;
    }
  }
  function secureLocationAvailable() {
    const isLocalhost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
    if (!window.isSecureContext && !isLocalhost) {
      status('लाइव GPS के लिए HTTPS ज़रूरी है। localhost या HTTPS साइट खोलें।');
      return false;
    }
    if (!navigator.geolocation) {
      status('इस ब्राउज़र में GPS लोकेशन उपलब्ध नहीं है।');
      return false;
    }
    return true;
  }
  async function sendLocation() {
    if (!state.sharing || !state.position) return;
    const now = Date.now();
    if (now - state.lastSentAt < 7000) return;
    state.lastSentAt = now;
    const identity = getIdentity();
    try {
      const response = await fetch('/api/location/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          userId: getUserId(),
          name: identity.name,
          role: identity.role,
          lat: state.position.coords.latitude,
          lng: state.position.coords.longitude,
          shareToken: getShareToken() || undefined
        })
      });
      const data = await response.json();
      if (response.status === 403) {
        renewShareSession();
        state.lastSentAt = 0;
        return sendLocation();
      }
      if (!response.ok || !data.ok) throw new Error(data.error || 'लोकेशन अपडेट नहीं हो सकी।');
      if (data.shareToken) {
        state.shareToken = data.shareToken;
        try {
          sessionStorage.setItem('self_live_geo_token', state.shareToken);
        } catch (error) {
          console.warn('Unable to retain the live-location session token.', error);
        }
      }
      status('लाइव लोकेशन चालू है। पास के लोग आपकी दूरी देख सकते हैं।');
      refreshNearby();
    } catch (error) {
      status(`लोकेशन सर्वर से जुड़ने में समस्या: ${error.message}`);
    }
  }
  function handlePosition(position) {
    if (!state.sharing) return;
    state.position = position;
    sendLocation();
    if (modal.classList.contains('open')) refreshNearby();
  }
  function handlePositionError(error) {
    const messages = {
      1: 'लोकेशन अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें, फिर दोबारा चालू करें।',
      2: 'आपकी लोकेशन अभी उपलब्ध नहीं है। GPS चालू करके फिर कोशिश करें।',
      3: 'लोकेशन मिलने में समय लगा। कृपया फिर कोशिश करें।'
    };
    status(messages[error.code] || 'लोकेशन प्राप्त नहीं हो सकी।');
    if (error.code === 1) {
      stopSharing();
      status(messages[1]);
    }
  }
  function startSharing() {
    if (!state.authenticated || state.sharing || !secureLocationAvailable()) return;
    state.sharing = true;
    byId('smGeoAiToggle').textContent = 'लाइव लोकेशन बंद करें';
    status('GPS अनुमति की प्रतीक्षा है…');
    try {
      state.watchId = navigator.geolocation.watchPosition(
        handlePosition,
        handlePositionError,
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
      );
    } catch (error) {
      stopSharing();
      status(`GPS शुरू नहीं हो सका: ${error.message}`);
      return;
    }
    state.updateTimer = setInterval(sendLocation, 30000);
    if (modal.classList.contains('open')) startNearbyPolling();
  }
  async function sendStopRequest(keepalive) {
    if (!state.userId) return;
    try {
      await fetch('/api/location/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        keepalive: !!keepalive,
        body: JSON.stringify({ userId: state.userId, shareToken: getShareToken() })
      });
    } catch (error) {
      console.warn('Unable to stop sharing immediately; server expiry will remove the location.', error);
    }
  }
  function stopSharing(keepalive) {
    const wasSharing = state.sharing;
    state.sharing = false;
    if (state.watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(state.watchId);
    if (state.updateTimer) clearInterval(state.updateTimer);
    if (state.nearbyTimer) clearInterval(state.nearbyTimer);
    state.watchId = null;
    state.updateTimer = null;
    state.nearbyTimer = null;
    state.position = null;
    state.lastSentAt = 0;
    byId('smGeoAiToggle').textContent = 'लाइव लोकेशन चालू करें';
    byId('smGeoAiNearby').replaceChildren(Object.assign(document.createElement('li'), {
      textContent: 'पास के लोगों को देखने के लिए लाइव लोकेशन चालू करें।'
    }));
    if (wasSharing) {
      status('लाइव लोकेशन बंद है।');
      sendStopRequest(keepalive);
    }
  }
  async function refreshNearby() {
    if (!state.position || !modal.classList.contains('open')) return;
    const params = new URLSearchParams({
      lat: String(state.position.coords.latitude),
      lng: String(state.position.coords.longitude),
      radiusKm: byId('smGeoAiRadius').value,
      role: byId('smGeoAiRole').value,
      excludeUserId: getUserId(),
      requesterId: getUserId()
    });
    try {
      const response = await fetch(`/api/location/nearby?${params.toString()}`, {
        cache: 'no-store',
        headers: { 'X-Live-Share-Token': getShareToken() }
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'आस-पास की सूची नहीं मिल सकी।');
      renderNearby(data.users || []);
    } catch (error) {
      byId('smGeoAiNearby').replaceChildren(Object.assign(document.createElement('li'), {
        textContent: `सूची लोड नहीं हुई: ${error.message}`
      }));
    }
  }
  function renderNearby(users) {
    const list = byId('smGeoAiNearby');
    list.replaceChildren();
    if (!users.length) {
      list.appendChild(Object.assign(document.createElement('li'), {
        textContent: `इस ${byId('smGeoAiRadius').value} km दायरे में कोई सक्रिय मिलान नहीं मिला।`
      }));
      return;
    }
    users.forEach(user => {
      const item = document.createElement('li');
      item.textContent = `${user.name} • ${user.role} — ${Number(user.distanceKm).toFixed(2)} km`;
      list.appendChild(item);
    });
  }
  function startNearbyPolling() {
    if (state.nearbyTimer) clearInterval(state.nearbyTimer);
    refreshNearby();
    state.nearbyTimer = setInterval(refreshNearby, 10000);
  }
  async function askAssistant(query) {
    const question = String(query || '').trim();
    if (!question) {
      byId('smGeoAiAnswer').textContent = 'अपनी ज़रूरत लिखें या बोलें।';
      return;
    }
    byId('smGeoAiAnswer').textContent = 'जवाब खोजा जा रहा है…';
    try {
      const response = await fetch('/api/ai/voice-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          query: question,
          lat: state.position ? state.position.coords.latitude : null,
          lng: state.position ? state.position.coords.longitude : null,
          role: byId('smGeoAiRole').value,
          radiusKm: Number(byId('smGeoAiRadius').value),
          userId: state.position ? getUserId() : '',
          shareToken: state.position ? getShareToken() : ''
        })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'अभी जवाब नहीं मिल सका।');
      byId('smGeoAiAnswer').textContent = data.answer;
      if ('speechSynthesis' in window && data.answer) {
        const utterance = new SpeechSynthesisUtterance(data.answer);
        utterance.lang = /[अ-ह]/.test(data.answer) ? 'hi-IN' : 'en-IN';
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      byId('smGeoAiAnswer').textContent = `सहायक से संपर्क नहीं हो सका: ${error.message}`;
    }
  }
  function startVoiceRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      byId('smGeoAiAnswer').textContent = 'इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है—नीचे लिखकर पूछें।';
      byId('smGeoAiQuestion').focus();
      return;
    }
    if (state.recognition) state.recognition.stop();
    const recognition = new Recognition();
    state.recognition = recognition;
    recognition.lang = localStorage.getItem('self_lang_code') || 'hi-IN';
    recognition.onresult = event => {
      const transcript = event.results && event.results[0] && event.results[0][0]
        ? event.results[0][0].transcript
        : '';
      byId('smGeoAiQuestion').value = transcript;
      askAssistant(transcript);
    };
    recognition.onerror = event => {
      const message = event.error === 'not-allowed'
        ? 'माइक्रोफ़ोन अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें या लिखकर पूछें।'
        : 'आवाज़ समझ नहीं आई—कृपया दोबारा बोलें या लिखकर पूछें।';
      byId('smGeoAiAnswer').textContent = message;
    };
    recognition.onend = () => { if (state.recognition === recognition) state.recognition = null; };
    byId('smGeoAiAnswer').textContent = 'सुन रहा हूँ…';
    recognition.start();
  }

  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.closest('[data-geo-close]')) close();
  });
  byId('smGeoAiToggle').addEventListener('click', () => {
    if (state.sharing) stopSharing();
    else startSharing();
  });
  byId('smGeoAiRadius').addEventListener('change', refreshNearby);
  byId('smGeoAiRole').addEventListener('change', refreshNearby);
  byId('smGeoAiQuestionForm').addEventListener('submit', event => {
    event.preventDefault();
    askAssistant(byId('smGeoAiQuestion').value);
  });
  byId('smGeoAiVoice').addEventListener('click', startVoiceRecognition);
  window.addEventListener('pagehide', () => {
    if (state.sharing) {
      state.sharing = false;
      sendStopRequest(true);
    }
  });

  window.SMGeoAI = { open, close, setAuthenticated, startVoiceRecognition };
  setAuthenticated(localStorage.getItem('self_logged_in') === '1' && !!localStorage.getItem('self_user_name'));
})();
