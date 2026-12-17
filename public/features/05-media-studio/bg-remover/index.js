(function() {
  const styles = `
    .sm-bg-modal { position:fixed; inset:0; z-index:10050; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.4); }
    .sm-bg-modal.open { display:flex; }
    .sm-bg-dialog { width:min(760px,100%); max-height:92vh; overflow:auto; padding:14px; border:1px solid #bbf7d0; border-radius:14px; background:#fff; color:#166534; box-shadow:0 12px 36px rgba(22,101,52,.2); }
    .sm-bg-head,.sm-bg-actions { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
    .sm-bg-head h2 { margin:0; font-size:1.05rem; }
    .sm-bg-dialog button,.sm-bg-upload { border:1px solid #bbf7d0; border-radius:8px; padding:8px 10px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-bg-dialog button.primary { background:#166534; border-color:#166534; color:#fff; }
    .sm-bg-dialog button:disabled { opacity:.55; cursor:wait; }
    .sm-bg-upload { display:inline-flex; align-items:center; gap:6px; }
    .sm-bg-upload input { max-width:180px; }
    .sm-bg-previews { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:12px 0; }
    .sm-bg-preview { min-width:0; padding:8px; border:1px solid #dcfce7; border-radius:9px; background:#f0fdf4; }
    .sm-bg-preview strong { display:block; margin-bottom:6px; font-size:.8rem; }
    .sm-bg-preview canvas { display:block; width:100%; height:240px; object-fit:contain; background-color:#fff; background-image:linear-gradient(45deg,#e5e7eb 25%,transparent 25%),linear-gradient(-45deg,#e5e7eb 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e5e7eb 75%),linear-gradient(-45deg,transparent 75%,#e5e7eb 75%); background-size:16px 16px; background-position:0 0,0 8px,8px -8px,-8px 0; border-radius:6px; }
    .sm-bg-colors { display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin:8px 0; }
    .sm-bg-colors button { min-width:30px; min-height:30px; padding:3px; }
    .sm-bg-message { min-height:1.2em; font-size:.8rem; }
    @media(max-width:520px) { .sm-bg-previews { grid-template-columns:1fr; } }
  `;
  if (!document.getElementById('sm-bg-styles')) {
    const style = document.createElement('style');
    style.id = 'sm-bg-styles';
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
      window.SMImageOptimizer.optimizeFile(file, {
        maxDimension: 1200,
        format: file.type === 'image/png' ? 'image/png' : 'image/webp'
      }).then(resolve).catch(reject);
    });
  }
  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('फ़ोटो preview नहीं हो सका।'));
      image.src = source;
    });
  }
  function canvasFromImage(image) {
    const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas उपलब्ध नहीं है।');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { canvas, context };
  }
  function removeBackground(canvas, context) {
    const width = canvas.width;
    const height = canvas.height;
    const frame = context.getImageData(0, 0, width, height);
    const pixels = frame.data;
    const corners = [
      0,
      (width - 1) * 4,
      (height - 1) * width * 4,
      ((height - 1) * width + width - 1) * 4
    ];
    const background = [0, 1, 2].map(channel =>
      Math.round(corners.reduce((sum, index) => sum + pixels[index + channel], 0) / corners.length)
    );
    const tolerance = 56;
    const softness = 28;
    const seen = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0;
    let tail = 0;
    const colorDistance = pixel => {
      const offset = pixel * 4;
      const red = pixels[offset] - background[0];
      const green = pixels[offset + 1] - background[1];
      const blue = pixels[offset + 2] - background[2];
      return Math.sqrt(red * red * .3 + green * green * .59 + blue * blue * .11);
    };
    const enqueue = pixel => {
      if (!seen[pixel] && colorDistance(pixel) <= tolerance + softness) {
        seen[pixel] = 1;
        queue[tail++] = pixel;
      }
    };
    for (let x = 0; x < width; x++) {
      enqueue(x);
      enqueue((height - 1) * width + x);
    }
    for (let y = 0; y < height; y++) {
      enqueue(y * width);
      enqueue(y * width + width - 1);
    }
    while (head < tail) {
      const pixel = queue[head++];
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      const distance = colorDistance(pixel);
      const fade = Math.max(0, Math.min(1, (distance - tolerance) / softness));
      pixels[pixel * 4 + 3] = Math.round(pixels[pixel * 4 + 3] * fade);
      if (x > 0) enqueue(pixel - 1);
      if (x + 1 < width) enqueue(pixel + 1);
      if (y > 0) enqueue(pixel - width);
      if (y + 1 < height) enqueue(pixel + width);
    }
    context.putImageData(frame, 0, 0);
    return canvas.toDataURL('image/png');
  }
  function open(options) {
    const settings = options || {};
    let modal = document.getElementById('sm-bg-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-bg-modal';
      modal.className = 'sm-bg-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `<section class="sm-bg-dialog">
      <div class="sm-bg-head"><h2>बैकग्राउंड हटाएं (BG Remove)</h2><button type="button" data-bg-close aria-label="Close">✕</button></div>
      <label class="sm-bg-upload">फ़ोटो चुनें <input type="file" data-bg-file accept="image/*"></label>
      <div class="sm-bg-colors"><strong>Background Color:</strong><select data-bg-color-mode><option value="transparent">Transparent (PNG)</option><option value="#FFFFFF">Pure White (#FFFFFF)</option><option value="custom">Custom Color</option></select>
        <input type="color" data-bg-custom-color value="#dcfce7" aria-label="Custom background color">
        <button type="button" data-bg-swatch="#FFFFFF" aria-label="White swatch" style="background:#fff"></button>
        <button type="button" data-bg-swatch="#dcfce7" aria-label="Green swatch" style="background:#dcfce7"></button>
        <button type="button" data-bg-swatch="#fef3c7" aria-label="Cream swatch" style="background:#fef3c7"></button>
      </div>
      <div class="sm-bg-previews">
        <div class="sm-bg-preview"><strong>पहले</strong><canvas data-bg-before aria-label="Original photo preview"></canvas></div>
        <div class="sm-bg-preview"><strong>बाद में</strong><canvas data-bg-after aria-label="Background removed preview"></canvas></div>
      </div>
      <p class="sm-bg-message" data-bg-message aria-live="polite"></p>
      <div class="sm-bg-actions">
        <button type="button" class="primary" data-bg-process>ऑटो बैकग्राउंड हटाएं</button>
        <button type="button" data-bg-ai>AI सर्वर से हटाएं (वैकल्पिक)</button>
        <button type="button" data-bg-use disabled>यह फ़ोटो सेव करें</button>
        <button type="button" data-bg-download disabled>डाउनलोड PNG</button>
      </div>
    </section>`;
    modal.classList.add('open');
    let originalData = '';
    let resultData = '';
    const fileInput = modal.querySelector('[data-bg-file]');
    const message = modal.querySelector('[data-bg-message]');
    const before = modal.querySelector('[data-bg-before]');
    const after = modal.querySelector('[data-bg-after]');
    const colorMode = modal.querySelector('[data-bg-color-mode]');
    const customColor = modal.querySelector('[data-bg-custom-color]');
    const useButton = modal.querySelector('[data-bg-use]');
    const downloadButton = modal.querySelector('[data-bg-download]');
    let transparentResult = '';
    const drawPreview = async (canvas, source, background) => {
      const image = await loadImage(source);
      const ratio = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas उपलब्ध नहीं है।');
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (background) {
        context.fillStyle = background;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return context;
    };
    const refreshResult = async () => {
      if (!transparentResult) return;
      const mode = colorMode.value;
      const background = mode === 'transparent' ? '' : mode === 'custom' ? customColor.value : mode;
      await drawPreview(after, transparentResult, background);
      resultData = after.toDataURL('image/png');
      useButton.disabled = false;
      downloadButton.disabled = false;
    };
    const setOriginal = async file => {
      const optimized = await readFile(file);
      originalData = optimized.dataUrl;
      resultData = '';
      transparentResult = '';
      await drawPreview(before, originalData, '#fff');
      after.getContext('2d').clearRect(0, 0, after.width, after.height);
      useButton.disabled = true;
      downloadButton.disabled = true;
      message.textContent = `फ़ोटो compress हुई: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅ अब बैकग्राउंड हटाएं।`;
    };
    if (settings.file) {
      setOriginal(settings.file).catch(error => {
        console.error('Unable to load background-removal input.', error);
        message.textContent = error.message;
      });
    }
    modal.onclick = async event => {
      if (event.target === modal || event.target.closest('[data-bg-close]')) {
        modal.classList.remove('open');
        return;
      }
      if (event.target.closest('[data-bg-process]')) {
        if (!originalData) {
          message.textContent = 'पहले फ़ोटो चुनें।';
          return;
        }
        try {
          const image = await loadImage(originalData);
          const { canvas, context } = canvasFromImage(image);
          transparentResult = removeBackground(canvas, context);
          await refreshResult();
          message.textContent = 'स्थानीय Canvas प्रोसेस पूरा हुआ।';
        } catch (error) {
          console.error('Local background removal failed.', error);
          message.textContent = error.message || 'फ़ोटो प्रोसेस नहीं हो सकी।';
        }
      }
      if (event.target.closest('[data-bg-ai]')) {
        if (!originalData) {
          message.textContent = 'पहले फ़ोटो चुनें।';
          return;
        }
        const button = modal.querySelector('[data-bg-ai]');
        button.disabled = true;
        message.textContent = 'वैकल्पिक AI सर्वर से अनुरोध भेजा जा रहा है…';
        try {
          const response = await fetch('/api/media/remove-bg', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: originalData })
          });
          if (!response.ok) {
            const detail = await response.json().catch(() => ({}));
            throw new Error(detail.error || 'AI API कॉन्फ़िगर नहीं है; स्थानीय Canvas विकल्प इस्तेमाल करें।');
          }
          const blob = await response.blob();
          const optimized = await readFile(new File([blob], 'background-removed.png', { type: blob.type || 'image/png' }));
          transparentResult = optimized.dataUrl;
          message.textContent = `AI image compress हुई: ${window.SMImageOptimizer.formatBytes(optimized.beforeBytes)} → ${window.SMImageOptimizer.formatBytes(optimized.afterBytes)} ✅`;
          await refreshResult();
        } catch (error) {
          console.error('Background-removal API request failed.', error);
          message.textContent = `${error.message} स्थानीय Canvas विकल्प उपलब्ध है।`;
        } finally {
          button.disabled = false;
        }
      }
      if (event.target.closest('[data-bg-use]') && resultData) {
        try {
          if (typeof settings.onUse === 'function') await settings.onUse(resultData);
          modal.classList.remove('open');
        } catch (error) {
          console.error('Unable to save background-removal result.', error);
          message.textContent = error.message || 'फ़ोटो सेव नहीं हो सकी।';
        }
      }
      if (event.target.closest('[data-bg-download]') && resultData) {
        const link = document.createElement('a');
        link.href = resultData;
        link.download = 'background-removed.png';
        link.click();
      }
      const swatch = event.target.closest('[data-bg-swatch]');
      if (swatch) {
        colorMode.value = 'custom';
        customColor.value = swatch.dataset.bgSwatch;
        refreshResult().catch(error => { console.error('Unable to preview background color.', error); message.textContent = error.message; });
      }
    };
    colorMode.onchange = () => refreshResult().catch(error => {
      console.error('Unable to preview background color.', error);
      message.textContent = error.message;
    });
    customColor.oninput = () => {
      if (colorMode.value === 'custom') refreshResult().catch(error => {
        console.error('Unable to preview background color.', error);
        message.textContent = error.message;
      });
    };
    fileInput.onchange = () => {
      if (!fileInput.files || !fileInput.files[0]) return;
      setOriginal(fileInput.files[0]).catch(error => {
        console.error('Unable to load background-removal input.', error);
        message.textContent = error.message;
      });
    };
  }
  window.SMBgRemover = { open };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['05-media-studio_bg-remover'] = { active: true, init() {}, open };
})();
