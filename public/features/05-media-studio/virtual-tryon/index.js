(function() {
  const styles = `
    .sm-tryon-modal { position:fixed; inset:0; z-index:10060; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.4); }
    .sm-tryon-modal.open { display:flex; }
    .sm-tryon-dialog { width:min(940px,100%); max-height:94vh; overflow:auto; padding:14px; border:1px solid #bbf7d0; border-radius:14px; background:#fff; color:#166534; box-shadow:0 12px 36px rgba(22,101,52,.2); }
    .sm-tryon-head,.sm-tryon-row,.sm-tryon-actions { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
    .sm-tryon-head h2 { margin:0; font-size:1.05rem; }
    .sm-tryon-dialog button,.sm-tryon-dialog select,.sm-tryon-dialog input[type=file] { border:1px solid #bbf7d0; border-radius:8px; padding:7px 9px; background:#dcfce7; color:#166534; font-weight:800; }
    .sm-tryon-dialog button { cursor:pointer; }
    .sm-tryon-dialog button.primary { background:#166534; border-color:#166534; color:#fff; }
    .sm-tryon-dialog button:disabled { opacity:.55; cursor:wait; }
    .sm-tryon-row { justify-content:flex-start; margin:9px 0; }
    .sm-tryon-row label { display:grid; gap:4px; font-size:.78rem; font-weight:800; }
    .sm-tryon-row input[type=range] { width:130px; accent-color:#166534; }
    .sm-tryon-stage { display:block; width:100%; max-height:62vh; border:1px solid #bbf7d0; border-radius:9px; background:#f0fdf4; touch-action:none; }
    .sm-tryon-message { min-height:1.2em; font-size:.8rem; }
    .sm-tryon-product-button { border:1px solid #166534; border-radius:8px; padding:6px 9px; background:#dcfce7; color:#166534; font-size:.75rem; font-weight:800; cursor:pointer; white-space:nowrap; }
    .sm-tryon-product-button:hover,.sm-tryon-product-button:focus-visible { background:#bbf7d0; outline-color:#166534; }
  `;
  if (!document.getElementById('sm-tryon-styles')) {
    const style = document.createElement('style');
    style.id = 'sm-tryon-styles';
    style.textContent = styles;
    document.head.appendChild(style);
  }
  const notify = message => {
    if (typeof window.toast === 'function') window.toast(message);
    else window.alert(message);
  };
  function readFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('कृपया image फ़ाइल चुनें।'));
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        reject(new Error('फ़ोटो 12 MB से छोटी चुनें।'));
        return;
      }
      if (!window.SMImageOptimizer) {
        reject(new Error('Photo optimizer मॉड्यूल उपलब्ध नहीं है।'));
        return;
      }
      window.SMImageOptimizer.optimizeFile(file, { maxDimension: 1200 })
        .then(resolve)
        .catch(reject);
    });
  }
  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('इमेज लोड नहीं हो सकी।'));
      image.src = source;
    });
  }
  const wearableTerms = [
    /लहंगा|साड़ी|दुपट्टा|सूट|कुर्ती|कपड़ा|ड्रेस|हुडी|शर्ट|जैकेट|ज्वेलरी|हार|झुमका|चूड़ी|अंगूठी|मेकअप|घड़ी|वॉच|चश्मा|जूते|शूज़|सैंडल|चप्पल|शेरवानी|कोट-पैंट|गाउन/i,
    /\b(?:lehenga|saree|dupatta|dress|kurti|suit|hoodie|shirt|jacket|apparel|clothing|fashion|wear|jewellery|jewelry|necklace|earring|ring|bridal|watch|smartwatch|glasses|sunglasses|shoes|footwear|sandal|sneaker|sherwani|coat|blazer|gown)\b/i,
    /\bjewellery\s+set\b/i
  ];
  const rentalTerms = /रेंट|रेंटल|किराए|\brent(?:al)?\b/i;
  const rentalWearableTerms = /लहंगा|साड़ी|दुपट्टा|सूट|कुर्ती|ड्रेस|हुडी|शर्ट|जैकेट|ज्वेलरी|शेरवानी|कोट-पैंट|गाउन|\b(?:lehenga|saree|dupatta|dress|kurti|suit|hoodie|shirt|jacket|bridal|sherwani|coat|blazer|gown|jewellery\s+set)\b/i;
  function isWearableProduct(product) {
    const text = `${product && (product.title || product.name) || ''} ${product && (product.cat || product.category) || ''}`;
    return wearableTerms.some(term => term.test(text))
      || (rentalTerms.test(text) && rentalWearableTerms.test(text));
  }
  function getProductOptions() {
    if (typeof window.SMMarketplaceProducts !== 'function') return [];
    return window.SMMarketplaceProducts().filter(product =>
      isWearableProduct(product) && product.tryOnEnabled !== false
    );
  }
  function open(options) {
    const settings = options || {};
    let modal = document.getElementById('sm-tryon-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-tryon-modal';
      modal.className = 'sm-tryon-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    const products = getProductOptions();
    const selectedProduct = settings.product || null;
    let selectedIndex = -1;
    if (selectedProduct) {
      selectedIndex = products.findIndex(product => String(product.id) === String(selectedProduct.id));
      if (selectedIndex < 0) {
        products.push(selectedProduct);
        selectedIndex = products.length - 1;
      }
    }
    modal.innerHTML = `<section class="sm-tryon-dialog">
      <div class="sm-tryon-head"><h2>ड्रेस ट्राई-ऑन (पहनकर देखें)</h2><button type="button" data-tryon-close aria-label="Close">✕</button></div>
      <div class="sm-tryon-row">
        <label>अपनी फ़ोटो / कैमरा <input type="file" data-tryon-person accept="image/*" capture="user"></label>
        <label>मार्केटप्लेस ड्रेस
          <select data-tryon-product><option value="">ड्रेस चुनें</option>${products.map((item, index) =>
    `<option value="${index}" ${index === selectedIndex ? 'selected' : ''}>${String(item.title || 'Garment').replace(/[&<>"']/g, '')}</option>`).join('')}</select>
        </label>
        <label>या कपड़े की फ़ोटो <input type="file" data-tryon-garment accept="image/*"></label>
      </div>
      <div class="sm-tryon-row">
        <label>आकार <input type="range" min="90" max="420" value="220" data-tryon-size></label>
        <label>घुमाएं <input type="range" min="-180" max="180" value="0" data-tryon-rotate></label>
        <span>कपड़े को खींचकर जगह बदलें।</span>
      </div>
      <canvas class="sm-tryon-stage" data-tryon-canvas width="900" height="560" aria-label="Try-on preview canvas"></canvas>
      <p class="sm-tryon-message" data-tryon-message aria-live="polite">पहले अपनी फ़ोटो चुनें, फिर कपड़ा चुनें या अपलोड करें।</p>
      <div class="sm-tryon-actions">
        <button type="button" data-tryon-ai>AI try-on (वैकल्पिक)</button>
        <button type="button" data-tryon-share>शेयर करें</button>
        <button type="button" class="primary" data-tryon-download>Preview डाउनलोड करें</button>
      </div>
    </section>`;
    modal.classList.add('open');
    const canvas = modal.querySelector('[data-tryon-canvas]');
    const context = canvas.getContext('2d');
    if (!context) {
      modal.querySelector('[data-tryon-message]').textContent = 'Canvas उपलब्ध नहीं है।';
      return;
    }
    const personInput = modal.querySelector('[data-tryon-person]');
    const garmentInput = modal.querySelector('[data-tryon-garment]');
    const productSelect = modal.querySelector('[data-tryon-product]');
    const sizeInput = modal.querySelector('[data-tryon-size]');
    const rotateInput = modal.querySelector('[data-tryon-rotate]');
    const message = modal.querySelector('[data-tryon-message]');
    let personImage = null;
    let personData = '';
    let garmentImage = null;
    let garmentData = '';
    let garmentName = 'ड्रेस preview';
    let garmentX = canvas.width / 2;
    let garmentY = canvas.height / 2;
    let garmentSize = Number(sizeInput.value);
    let rotation = 0;
    let dragging = false;
    const productAtIndex = index => index === '' ? undefined : products[Number(index)];
    if (selectedProduct) {
      garmentName = String(selectedProduct.title || selectedProduct.name || 'ड्रेस');
      productSelect.value = String(selectedIndex);
    }
    const drawGarment = () => {
      const width = garmentSize;
      const height = width * 1.12;
      context.save();
      context.translate(garmentX, garmentY);
      context.rotate(rotation * Math.PI / 180);
      if (garmentImage) {
        const ratio = Math.min(width / garmentImage.naturalWidth, height / garmentImage.naturalHeight);
        const drawWidth = garmentImage.naturalWidth * ratio;
        const drawHeight = garmentImage.naturalHeight * ratio;
        context.drawImage(garmentImage, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      } else {
        context.fillStyle = 'rgba(220,252,231,.88)';
        context.strokeStyle = '#166534';
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(-width * .22, -height * .38);
        context.lineTo(-width * .47, -height * .23);
        context.lineTo(-width * .36, -height * .02);
        context.lineTo(-width * .23, -height * .10);
        context.lineTo(-width * .18, height * .42);
        context.lineTo(width * .18, height * .42);
        context.lineTo(width * .23, -height * .10);
        context.lineTo(width * .36, -height * .02);
        context.lineTo(width * .47, -height * .23);
        context.lineTo(width * .22, -height * .38);
        context.lineTo(0, -height * .26);
        context.closePath();
        context.fill();
        context.stroke();
        context.fillStyle = '#166534';
        context.font = `bold ${Math.max(14, width * .09)}px system-ui`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(garmentName.slice(0, 20), 0, height * .12, width * .62);
      }
      context.restore();
      context.save();
      context.strokeStyle = '#166534';
      context.setLineDash([6, 5]);
      context.strokeRect(garmentX - width / 2, garmentY - height / 2, width, height);
      context.restore();
    };
    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#f0fdf4';
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (personImage) {
        const ratio = Math.min(canvas.width / personImage.naturalWidth, canvas.height / personImage.naturalHeight);
        const width = personImage.naturalWidth * ratio;
        const height = personImage.naturalHeight * ratio;
        context.drawImage(personImage, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      } else {
        context.fillStyle = '#166534';
        context.font = 'bold 22px system-ui';
        context.textAlign = 'center';
        context.fillText('अपनी फ़ोटो चुनें', canvas.width / 2, canvas.height / 2);
      }
      if (garmentData || garmentName !== 'ड्रेस preview') drawGarment();
    };
    const setPerson = async file => {
      const optimized = await readFile(file);
      personData = optimized.dataUrl;
      personImage = await loadImage(personData);
      draw();
      message.textContent = `फ़ोटो compress हुई: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`;
    };
    const setGarmentImage = async (data, name) => {
      garmentData = data;
      garmentImage = await loadImage(data);
      garmentName = name || 'Garment';
      draw();
    };
    if (selectedProduct && selectedProduct.image) {
      setGarmentImage(selectedProduct.image, garmentName).catch(error => {
        console.error('Unable to preload selected garment photo.', error);
        message.textContent = 'उत्पाद की फ़ोटो लोड नहीं हुई; कपड़े की फ़ोटो अपलोड करें।';
      });
    }
    personInput.onchange = () => {
      if (personInput.files && personInput.files[0]) {
        setPerson(personInput.files[0]).catch(error => {
          console.error('Unable to load try-on person photo.', error);
          message.textContent = error.message;
        });
      }
    };
    garmentInput.onchange = () => {
      if (garmentInput.files && garmentInput.files[0]) {
        readFile(garmentInput.files[0]).then(async optimized => {
          await setGarmentImage(optimized.dataUrl, garmentInput.files[0].name);
          message.textContent = `कपड़े की फ़ोटो compress हुई: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`;
        })
          .catch(error => {
            console.error('Unable to load garment photo.', error);
            message.textContent = error.message;
          });
      }
    };
    productSelect.onchange = async () => {
      const product = productAtIndex(productSelect.value);
      if (!product) {
        garmentImage = null;
        garmentData = '';
        garmentName = 'ड्रेस preview';
        draw();
        return;
      }
      garmentName = String(product.title || 'ड्रेस');
      garmentData = '';
      garmentImage = null;
      if (product.image) {
        try {
          await setGarmentImage(product.image, garmentName);
        } catch (error) {
          console.error('Unable to load marketplace garment photo.', error);
          message.textContent = 'उत्पाद की फ़ोटो लोड नहीं हुई; ड्रेस का सामान्य preview दिखाया जा रहा है।';
          draw();
        }
      } else {
        draw();
      }
    };
    sizeInput.oninput = () => {
      garmentSize = Number(sizeInput.value);
      draw();
    };
    rotateInput.oninput = () => {
      rotation = Number(rotateInput.value);
      draw();
    };
    const pointerPosition = event => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
      };
    };
    canvas.onpointerdown = event => {
      const point = pointerPosition(event);
      if (Math.abs(point.x - garmentX) <= garmentSize / 2 && Math.abs(point.y - garmentY) <= garmentSize * .56) {
        dragging = true;
        canvas.setPointerCapture(event.pointerId);
      }
    };
    canvas.onpointermove = event => {
      if (!dragging) return;
      const point = pointerPosition(event);
      garmentX = point.x;
      garmentY = point.y;
      draw();
    };
    canvas.onpointerup = () => { dragging = false; };
    canvas.onpointercancel = () => { dragging = false; };
    modal.onclick = async event => {
      if (event.target === modal || event.target.closest('[data-tryon-close]')) {
        modal.classList.remove('open');
        return;
      }
      if (event.target.closest('[data-tryon-download]')) {
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = 'self-virtual-tryon.png';
        link.click();
      }
      if (event.target.closest('[data-tryon-share]')) {
        if (!personImage) {
          message.textContent = 'पहले अपनी फ़ोटो चुनें।';
          return;
        }
        try {
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          if (!blob) throw new Error('Preview export नहीं हो सका।');
          const file = new File([blob], 'self-virtual-tryon.png', { type: 'image/png' });
          if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
            await navigator.share({ title: 'Virtual Try-On Preview', files: [file] });
          } else {
            message.textContent = 'इस browser में फ़ाइल sharing उपलब्ध नहीं है; Preview डाउनलोड करें।';
          }
        } catch (error) {
          if (error.name !== 'AbortError') {
            console.error('Unable to share try-on preview.', error);
            message.textContent = 'Preview शेयर नहीं हो सका; इसे डाउनलोड करें।';
          }
        }
      }
      if (event.target.closest('[data-tryon-ai]')) {
        if (!personData) {
          message.textContent = 'पहले अपनी फ़ोटो चुनें।';
          return;
        }
        const button = modal.querySelector('[data-tryon-ai]');
        button.disabled = true;
        message.textContent = 'वैकल्पिक AI try-on सर्वर से अनुरोध भेजा जा रहा है…';
        try {
          const response = await fetch('/api/ai/tryon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              person: personData,
              garment: garmentData || null,
              preview: canvas.toDataURL('image/png'),
              garmentName
            })
          });
          if (!response.ok) {
            const detail = await response.json().catch(() => ({}));
            throw new Error(detail.error || 'AI API कॉन्फ़िगर नहीं है; local preview का उपयोग करें।');
          }
          const type = response.headers.get('content-type') || '';
          if (type.includes('application/json')) {
            const result = await response.json();
            const image = result.image || result.imageData || result.imageUrl;
            if (!image) throw new Error('AI सेवा ने preview image नहीं लौटाई।');
            personImage = await loadImage(image);
            personData = image;
            draw();
          } else {
            const blob = await response.blob();
            const optimizedPerson = await readFile(new File([blob], 'ai-tryon.png', { type: blob.type || 'image/png' }));
            personData = optimizedPerson.dataUrl;
            personImage = await loadImage(personData);
            draw();
          }
          message.textContent = 'AI try-on preview तैयार है।';
        } catch (error) {
          console.error('AI try-on request failed.', error);
          message.textContent = `${error.message} स्थानीय drag/resize preview उपलब्ध है।`;
        } finally {
          button.disabled = false;
        }
      }
    };
    draw();
  }
  function addProductTryOnButtons() {
    if (typeof window.SMMarketplaceProducts !== 'function') return;
    const products = new Map(window.SMMarketplaceProducts().map(product => [String(product.id), product]));
    document.querySelectorAll('.zg-card[data-product-id]').forEach(card => {
      const product = products.get(card.dataset.productId);
      const actions = card.querySelector('.zg-btns');
      if (!actions) return;
      let button = actions.querySelector('[data-card-tryon]');
      if (!product || !isWearableProduct(product) || product.tryOnEnabled === false) {
        if (button) button.remove();
        return;
      }
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'sm-tryon-product-button';
        button.dataset.cardTryon = '';
        button.textContent = 'पहनकर देखें';
        actions.appendChild(button);
      }
      button.onclick = event => {
        event.stopPropagation();
        window.SMVirtualTryon.open({ product });
      };
    });
  }
  const cardObserver = new MutationObserver(addProductTryOnButtons);
  cardObserver.observe(document.body, { childList: true, subtree: true });
  window.setTimeout(addProductTryOnButtons, 0);
  window.SMVirtualTryon = { open, isWearableProduct };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['05-media-studio_virtual-tryon'] = { active: true, init() {}, open, isWearableProduct };
})();
