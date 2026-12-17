(function() {
  const styles = `
    .sm-kyc-card { background:#fff; border:1px solid #bbf7d0; border-radius:12px; padding:12px; color:#166534; }
    .sm-kyc-card h3 { margin:0 0 6px; font-size:1rem; color:#166534; }
    .sm-kyc-summary { display:flex; align-items:center; gap:10px; margin:9px 0; }
    .sm-kyc-avatar { width:48px; height:48px; border-radius:50%; object-fit:cover; background:#dcfce7; border:2px solid #86efac; display:flex; align-items:center; justify-content:center; font-size:1.35rem; overflow:hidden; flex:0 0 auto; }
    .sm-kyc-avatar img { width:100%; height:100%; object-fit:cover; }
    .sm-kyc-status { display:inline-flex; align-items:center; border-radius:999px; padding:3px 8px; background:#dcfce7; color:#166534; font-size:.75rem; font-weight:800; }
    .sm-kyc-open { border:0; border-radius:8px; padding:8px 10px; background:#166534; color:#fff; font-weight:800; cursor:pointer; }
    .sm-kyc-modal { position:fixed; inset:0; z-index:10020; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.38); }
    .sm-kyc-modal.open { display:flex; }
    .sm-kyc-dialog { width:min(680px,100%); max-height:92vh; overflow:auto; background:#fff; border:1px solid #bbf7d0; border-radius:14px; padding:14px; color:#166534; box-shadow:0 12px 36px rgba(22,101,52,.18); }
    .sm-kyc-head { display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:1px solid #dcfce7; padding-bottom:9px; margin-bottom:10px; }
    .sm-kyc-head h2 { margin:0; color:#166534; font-size:1.1rem; }
    .sm-kyc-close { border:0; border-radius:7px; background:#dcfce7; color:#166534; padding:5px 9px; font-weight:800; cursor:pointer; }
    .sm-kyc-section { border:1px solid #dcfce7; border-radius:10px; padding:10px; margin:9px 0; }
    .sm-kyc-section h3 { margin:0 0 8px; font-size:.92rem; color:#166534; }
    .sm-kyc-photo-row { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .sm-kyc-photo-preview { width:76px; height:76px; border-radius:50%; object-fit:cover; background:#dcfce7; border:2px solid #86efac; }
    .sm-kyc-file-label { display:inline-flex; align-items:center; gap:5px; background:#dcfce7; color:#166534; padding:7px 9px; border-radius:7px; font-size:.8rem; font-weight:800; cursor:pointer; }
    .sm-kyc-file-label input { max-width:180px; font-size:.72rem; }
    .sm-kyc-doc-row { display:grid; grid-template-columns:minmax(135px,1fr) minmax(120px,1fr) auto; gap:7px; align-items:center; padding:7px 0; border-top:1px solid #f0fdf4; }
    .sm-kyc-doc-row:first-of-type { border-top:0; }
    .sm-kyc-input { width:100%; min-width:0; border:1px solid #bbf7d0; border-radius:7px; padding:7px; color:#166534; background:#fff; }
    .sm-kyc-note { font-size:.76rem; color:#4b6b56; margin:6px 0 0; }
    .sm-kyc-save { border:0; border-radius:8px; padding:9px 14px; background:#166534; color:#fff; font-weight:900; cursor:pointer; }
    @media(max-width:560px) { .sm-kyc-doc-row { grid-template-columns:1fr; } }
  `;
  if (!document.getElementById('sm-kyc-styles')) {
    const style = document.createElement('style');
    style.id = 'sm-kyc-styles';
    style.textContent = styles;
    document.head.appendChild(style);
  }

  const esc = value => String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const userName = () => localStorage.getItem('self_user_name') || 'यूज़र';
  const roleName = () => localStorage.getItem('self_active_role') || 'ग्राहक';
  const storageKey = () => 'self_profile_kyc_' +
    encodeURIComponent(userName().trim().toLowerCase()) + '_' +
    encodeURIComponent(roleName().trim().toLowerCase());
  const roleDocuments = role => {
    const value = String(role || '').toLowerCase();
    if (/राइडर|ड्राइवर|rider|driver/.test(value)) {
      return [
        ['dl', 'ड्राइविंग लाइसेंस (DL)'],
        ['rc', 'वाहन RC'],
        ['identity', 'आधार / ID']
      ];
    }
    if (/डॉक्टर|मैकेनिक|मिस्त्री|कारीगर|प्रोफेशनल|पंडित|इलेक्ट्रीशियन|प्लंबर|doctor|mechanic|technician|professional|artisan|pandit/.test(value)) {
      return [
        ['license', 'संबंधित प्रमाणपत्र / लाइसेंस'],
        ['identity', 'आधार / ID']
      ];
    }
    return [
      ['gst', 'GST नंबर / प्रमाणपत्र'],
      ['fssai', 'FSSAI लाइसेंस (फ़ूड/किराना)'],
      ['shop_id', 'दुकान रजिस्ट्रेशन / ID']
    ];
  };
  const blankData = () => ({ photo: '', biometric: null, documents: {} });
  function loadData() {
    try {
      return Object.assign(blankData(), JSON.parse(localStorage.getItem(storageKey()) || '{}'));
    } catch (error) {
      console.error('Unable to read saved profile data.', error);
      return blankData();
    }
  }
  function notify(message) {
    if (typeof window.toast === 'function') window.toast(message);
    else window.alert(message);
  }
  function avatar(photo, name) {
    return photo
      ? `<img src="${esc(photo)}" alt="${esc(name)} profile photo">`
      : `<span aria-hidden="true">👤</span>`;
  }
  function renderCard() {
    const data = loadData();
    const linked = !!(data.biometric && data.biometric.credentialId);
    return `<article class="sm-kyc-card">
      <h3>मेरी प्रोफ़ाइल व वेरिफिकेशन (KYC)</h3>
      <div class="sm-kyc-summary">
        <div class="sm-kyc-avatar">${avatar(data.photo, userName())}</div>
        <div><strong>${esc(userName())}</strong><br><span class="sm-kyc-status">${linked ? 'Biometric Active' : 'Not linked'}</span></div>
      </div>
      <button type="button" class="sm-kyc-open" data-profile-open>प्रोफ़ाइल वेरिफिकेशन खोलें</button>
    </article>`;
  }
  function ensureModal() {
    let modal = document.getElementById('sm-kyc-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-kyc-modal';
      modal.className = 'sm-kyc-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    return modal;
  }
  function renderModal() {
    const modal = ensureModal();
    const data = loadData();
    const docs = roleDocuments(roleName());
    const docMarkup = docs.map(([id, label]) => {
      const saved = data.documents[id] || {};
      return `<div class="sm-kyc-doc-row" data-kyc-doc="${id}">
        <div><strong>${esc(label)}</strong><br><span class="sm-kyc-status" data-doc-status>${esc(saved.status || 'Pending')}</span></div>
        <input class="sm-kyc-input" type="text" data-doc-number="${id}" value="${esc(saved.number || '')}" placeholder="नंबर / विवरण" aria-label="${esc(label)} नंबर">
        <label class="sm-kyc-file-label">फ़ाइल चुनें <input type="file" data-doc-file="${id}" accept="image/*,.pdf,application/pdf" aria-label="${esc(label)} फ़ाइल"></label>
      </div>`;
    }).join('');
    modal.innerHTML = `<div class="sm-kyc-dialog">
      <div class="sm-kyc-head"><h2>मेरी प्रोफ़ाइल व वेरिफिकेशन (KYC)</h2><button type="button" class="sm-kyc-close" data-kyc-close aria-label="Close">✕</button></div>
      <section class="sm-kyc-section">
        <h3>प्रोफ़ाइल फोटो</h3>
        <div class="sm-kyc-photo-row">
          <img class="sm-kyc-photo-preview" data-photo-preview src="${esc(data.photo || '')}" alt="Profile photo preview" ${data.photo ? '' : 'hidden'}>
          <span class="sm-kyc-avatar" data-photo-placeholder ${data.photo ? 'hidden' : ''}>👤</span>
          <label class="sm-kyc-file-label">कैमरा से लें <input type="file" data-photo-input accept="image/*" capture="user"></label>
          <label class="sm-kyc-file-label">डिवाइस से अपलोड करें <input type="file" data-photo-input accept="image/*"></label>
        </div>
      </section>
      <section class="sm-kyc-section">
        <h3>Biometric / Fingerprint Security (Passkey)</h3>
        <p><span class="sm-kyc-status" data-bio-status>${data.biometric && data.biometric.credentialId ? 'Active' : 'Not linked'}</span></p>
        <button type="button" class="sm-kyc-open" data-biometric-add>फिंगरप्रिंट / बायोमेट्रिक जोड़ें</button>
        <p class="sm-kyc-note">Passkey इसी डिवाइस पर WebAuthn से जोड़ी जाएगी। यह स्थानीय डेमो है; सर्वर-आधारित सत्यापन उपलब्ध नहीं है।</p>
      </section>
      <section class="sm-kyc-section">
        <h3>${esc(roleName())} के दस्तावेज़</h3>${docMarkup}
        <p class="sm-kyc-note">दस्तावेज़ की फ़ाइल का नाम और नंबर इस ब्राउज़र में सेव होंगे; फ़ाइल किसी सर्वर पर अपलोड नहीं होती। सत्यापन के बाद ही स्थिति Verified होगी।</p>
      </section>
      <button type="button" class="sm-kyc-save" data-kyc-save>प्रोफ़ाइल सेव करें</button>
      <p class="sm-kyc-note" data-kyc-message aria-live="polite"></p>
    </div>`;
    modal.classList.add('open');
    modal.dataset.profilePhoto = data.photo || '';
    modal.dataset.biometric = data.biometric ? JSON.stringify(data.biometric) : '';
    modal.dataset.documents = JSON.stringify(data.documents || {});
    modal.onclick = event => {
      if (event.target === modal || event.target.closest('[data-kyc-close]')) modal.classList.remove('open');
      if (event.target.closest('[data-biometric-add]')) linkBiometric(modal);
      if (event.target.closest('[data-kyc-save]')) saveProfile(modal);
    };
    modal.querySelectorAll('[data-photo-input]').forEach(input => {
      input.addEventListener('change', () => updatePhoto(input, modal));
    });
    modal.querySelectorAll('[data-doc-file]').forEach(input => {
      input.addEventListener('change', () => {
        const row = input.closest('[data-kyc-doc]');
        if (!row || !input.files || !input.files[0]) return;
        const docsNow = JSON.parse(modal.dataset.documents || '{}');
        const item = docsNow[input.dataset.docFile] || {};
        item.fileName = input.files[0].name;
        item.status = 'Pending';
        docsNow[input.dataset.docFile] = item;
        modal.dataset.documents = JSON.stringify(docsNow);
        row.querySelector('[data-doc-status]').textContent = 'Pending';
      });
    });
  }
  function updatePhoto(input, modal) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('कृपया image फ़ाइल चुनें।');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      notify('फोटो 8 MB से छोटी चुनें।');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => notify('फोटो पढ़ी नहीं जा सकी।');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => notify('फोटो preview नहीं हो सका।');
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 320;
        const context = canvas.getContext('2d');
        if (!context) {
          notify('फोटो तैयार नहीं हो सकी।');
          return;
        }
        const crop = Math.min(image.naturalWidth, image.naturalHeight);
        context.drawImage(image, (image.naturalWidth - crop) / 2, (image.naturalHeight - crop) / 2, crop, crop, 0, 0, 320, 320);
        const photo = canvas.toDataURL('image/jpeg', 0.82);
        modal.dataset.profilePhoto = photo;
        const preview = modal.querySelector('[data-photo-preview]');
        preview.src = photo;
        preview.hidden = false;
        modal.querySelector('[data-photo-placeholder]').hidden = true;
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }
  async function linkBiometric(modal) {
    const message = modal.querySelector('[data-kyc-message]');
    if (!window.isSecureContext || !navigator.credentials || typeof navigator.credentials.create !== 'function') {
      message.textContent = 'इस browser/context में WebAuthn उपलब्ध नहीं है। localhost या HTTPS और compatible device/browser का उपयोग करें।';
      return;
    }
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));
      const credential = await navigator.credentials.create({ publicKey: {
        challenge,
        rp: { name: 'Self Marketplace', id: location.hostname },
        user: { id: userId, name: userName(), displayName: userName() },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' },
        timeout: 60000,
        attestation: 'none'
      } });
      if (!credential) throw new Error('No passkey credential was returned.');
      const biometric = { credentialId: credential.id, createdAt: new Date().toISOString() };
      modal.dataset.biometric = JSON.stringify(biometric);
      modal.querySelector('[data-bio-status]').textContent = 'Active';
      message.textContent = 'Passkey इस डिवाइस पर जोड़ी गई। इसे सेव करने के लिए प्रोफ़ाइल सेव करें।';
    } catch (error) {
      console.error('WebAuthn registration failed.', error);
      message.textContent = error.name === 'NotAllowedError'
        ? 'बायोमेट्रिक अनुरोध रद्द हुआ या डिवाइस ने अनुमति नहीं दी।'
        : 'बायोमेट्रिक लिंक नहीं हो सकी: ' + error.message;
    }
  }
  function saveProfile(modal) {
    const previous = loadData();
    const documents = JSON.parse(modal.dataset.documents || '{}');
    modal.querySelectorAll('[data-doc-number]').forEach(input => {
      const id = input.dataset.docNumber;
      const doc = documents[id] || {};
      const old = previous.documents[id] || {};
      doc.number = input.value.trim();
      doc.status = doc.status === 'Verified' && doc.number === old.number ? 'Verified' : 'Pending';
      documents[id] = doc;
    });
    const biometric = modal.dataset.biometric ? JSON.parse(modal.dataset.biometric) : null;
    try {
      localStorage.setItem(storageKey(), JSON.stringify({
        photo: modal.dataset.profilePhoto || '',
        biometric,
        documents
      }));
    } catch (error) {
      console.error('Unable to save profile data.', error);
      modal.querySelector('[data-kyc-message]').textContent = 'सेव नहीं हो सका। फोटो का आकार घटाकर फिर कोशिश करें।';
      return;
    }
    modal.querySelector('[data-kyc-message]').textContent = 'प्रोफ़ाइल इस डिवाइस पर सेव हो गई।';
    document.dispatchEvent(new CustomEvent('self-profile-updated'));
  }

  window.SelfProfileKyc = {
    renderCard,
    openModal: renderModal,
    init() {}
  };
})();
