(function() {
  const style = document.createElement('style');
  style.textContent = `
    .sm-360-badge,.sm-video-badge { position:absolute; z-index:2; left:6px; top:6px; border:1px solid #166534; border-radius:999px; padding:4px 7px; background:#dcfce7; color:#166534; font-size:.68rem; font-weight:900; cursor:pointer; }
    .sm-video-badge { left:auto; right:6px; background:#166534; color:#fff; }
    .zg-card { position:relative; }
    .sm-360-modal { position:fixed; inset:0; z-index:10070; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.5); }
    .sm-360-modal.open { display:flex; }
    .sm-360-dialog { width:min(760px,100%); max-height:94vh; overflow:auto; padding:14px; border:1px solid #bbf7d0; border-radius:14px; background:#fff; color:#166534; }
    .sm-360-dialog header,.sm-360-actions { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
    .sm-360-dialog button { border:1px solid #bbf7d0; border-radius:8px; padding:8px 10px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-360-stage { display:block; width:100%; height:min(62vh,480px); object-fit:contain; background:#f0fdf4; border-radius:8px; touch-action:pan-y; user-select:none; }
    .sm-360-message { min-height:1.2em; font-size:.8rem; }
  `;
  document.head.appendChild(style);

  const angleNames = ['front', 'back', 'left', 'right', 'detail'];
  const safeImage = value => typeof value === 'string' && /^(data:image\/|https?:\/\/|\/)/i.test(value);
  const angleImages = product => {
    const images = product && product.images && typeof product.images === 'object' ? product.images : {};
    return angleNames.map(name => images[name]).filter(safeImage);
  };
  function productsById() {
    return new Map(typeof window.SMMarketplaceProducts === 'function'
      ? window.SMMarketplaceProducts().map(product => [String(product.id), product])
      : []);
  }

  function ensureModal() {
    let modal = document.getElementById('sm-360-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-360-modal';
      modal.className = 'sm-360-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    return modal;
  }

  function open(product, mode) {
    const modal = ensureModal();
    modal.innerHTML = `<section class="sm-360-dialog"><header><strong>${mode === 'video' ? '▶ प्रोडक्ट वीडियो' : '360° / 3D प्रोडक्ट व्यू'}</strong><button type="button" data-360-close>बंद करें</button></header><div data-360-content></div><p class="sm-360-message" data-360-message aria-live="polite"></p><div class="sm-360-actions"><button type="button" data-360-auto>ऑटो घुमाएं</button><button type="button" data-360-stop hidden>रोकें</button></div></section>`;
    modal.classList.add('open');
    const content = modal.querySelector('[data-360-content]');
    const message = modal.querySelector('[data-360-message]');
    let timer = 0;
    let angleIndex = 0;
    modal.onclick = event => {
      if (event.target === modal || event.target.closest('[data-360-close]')) {
        window.clearInterval(timer);
        modal.classList.remove('open');
      }
    };
    if (mode === 'video') {
      const video = document.createElement('video');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.style.cssText = 'display:block;width:100%;max-height:62vh;background:#000;border-radius:8px';
      content.appendChild(video);
      window.SMImageOptimizer.getAsset(product.videoAssetId).then(blob => {
        video.src = URL.createObjectURL(blob);
      }).catch(error => {
        console.error('Unable to load product video.', error);
        message.textContent = error.message;
      });
      modal.querySelector('[data-360-auto]').hidden = true;
      return;
    }
    const sources = angleImages(product);
    if (sources.length < 2) {
      message.textContent = 'इस प्रोडक्ट के लिए कई कोणों की तस्वीरें उपलब्ध नहीं हैं।';
      return;
    }
    const image = document.createElement('img');
    image.className = 'sm-360-stage';
    image.alt = `${product.title || 'Product'} angle preview`;
    image.draggable = false;
    image.src = sources[angleIndex];
    content.appendChild(image);
    const setAngle = index => {
      angleIndex = (index + sources.length) % sources.length;
      image.src = sources[angleIndex];
      message.textContent = `${angleIndex + 1} / ${sources.length} • बाएँ-दाएँ खींचकर देखें`;
    };
    let pointerX = null;
    image.addEventListener('pointerdown', event => { pointerX = event.clientX; image.setPointerCapture(event.pointerId); });
    image.addEventListener('pointerup', event => {
      if (pointerX === null) return;
      const delta = event.clientX - pointerX;
      pointerX = null;
      if (Math.abs(delta) > 18) setAngle(angleIndex + (delta < 0 ? 1 : -1));
    });
    modal.querySelector('[data-360-auto]').onclick = () => {
      if (timer) return;
      timer = window.setInterval(() => setAngle(angleIndex + 1), 900);
      modal.querySelector('[data-360-stop]').hidden = false;
      modal.querySelector('[data-360-auto]').hidden = true;
    };
    modal.querySelector('[data-360-stop]').onclick = () => {
      window.clearInterval(timer);
      timer = 0;
      modal.querySelector('[data-360-stop]').hidden = true;
      modal.querySelector('[data-360-auto]').hidden = false;
    };
    message.textContent = `1 / ${sources.length} • बाएँ-दाएँ खींचकर देखें`;
  }

  function addCardBadges() {
    const products = productsById();
    document.querySelectorAll('.zg-card[data-product-id]').forEach(card => {
      const product = products.get(card.dataset.productId);
      if (!product) return;
      const angles = angleImages(product);
      if (angles.length > 1 && !card.querySelector('[data-360-card]')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sm-360-badge';
        button.dataset['360Card'] = '';
        button.textContent = '360° / 3D देखें';
        button.onclick = event => { event.stopPropagation(); open(product); };
        card.appendChild(button);
      }
      if (product.videoAssetId && !card.querySelector('[data-video-card]')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sm-video-badge';
        button.dataset.videoCard = '';
        button.textContent = '▶ वीडियो';
        button.onclick = event => { event.stopPropagation(); open(product, 'video'); };
        card.appendChild(button);
      }
    });
  }
  new MutationObserver(addCardBadges).observe(document.body, { childList: true, subtree: true });
  window.setTimeout(addCardBadges, 0);
  window.SM360Viewer = { open, hasAngles: product => angleImages(product).length > 1 };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['05-media-studio_viewer-360'] = { active: true, init: addCardBadges, open };
})();
