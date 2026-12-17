(function() {
  const TARGET_BYTES = 250 * 1024;
  const DB_NAME = 'self-marketplace-media';
  const STORE_NAME = 'assets';

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('इमेज लोड नहीं हो सकी।'));
      image.src = source;
    });
  }

  function canvasBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('इमेज compress नहीं हो सकी।')), type, quality);
    });
  }

  async function optimizeFile(file, options) {
    const settings = options || {};
    if (!file || !file.type || !file.type.startsWith('image/')) throw new Error('कृपया image फ़ाइल चुनें।');
    const sourceUrl = URL.createObjectURL(file);
    try {
      const image = await loadImage(sourceUrl);
      const maxDimension = Math.max(1, Number(settings.maxDimension) || 800);
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas उपलब्ध नहीं है।');
      const format = settings.format || 'image/webp';
      if (format !== 'image/png') {
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let blob;
      if (format === 'image/png') {
        blob = await canvasBlob(canvas, 'image/png');
      } else {
        blob = await canvasBlob(canvas, format, 0.84);
        for (const quality of [0.76, 0.68, 0.58]) {
          if (blob.size <= (settings.targetBytes || TARGET_BYTES)) break;
          blob = await canvasBlob(canvas, format, quality);
        }
        if (blob.type !== format) blob = await canvasBlob(canvas, 'image/jpeg', 0.76);
      }
      return {
        dataUrl: await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('Compressed इमेज पढ़ी नहीं जा सकी।'));
          reader.onload = () => resolve(String(reader.result));
          reader.readAsDataURL(blob);
        }),
        beforeBytes: file.size,
        afterBytes: blob.size,
        width: canvas.width,
        height: canvas.height,
        type: blob.type
      };
    } finally {
      URL.revokeObjectURL(sourceUrl);
    }
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('इस browser में सुरक्षित media storage उपलब्ध नहीं है।'));
        return;
      }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME);
      };
      request.onerror = () => reject(request.error || new Error('Media storage नहीं खुल सका।'));
      request.onsuccess = () => resolve(request.result);
    });
  }

  async function saveAsset(blob) {
    if (!(blob instanceof Blob) || !blob.size) throw new Error('सही media फ़ाइल ज़रूरी है।');
    const database = await openDatabase();
    const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(blob, id);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Media सेव नहीं हो सका।'));
      transaction.onabort = () => reject(transaction.error || new Error('Media सेव नहीं हो सका।'));
    });
    database.close();
    return id;
  }

  async function getAsset(id) {
    if (!id) throw new Error('Media ID उपलब्ध नहीं है।');
    const database = await openDatabase();
    const blob = await new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Media नहीं पढ़ा जा सका।'));
    });
    database.close();
    if (!blob) throw new Error('सेव किया गया media इस device पर नहीं मिला।');
    return blob;
  }

  const formatBytes = bytes => bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  window.SMImageOptimizer = { optimizeFile, saveAsset, getAsset, formatBytes };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['05-media-studio_media-optimizer'] = { active: true, init() {}, optimizeFile, saveAsset, getAsset };
})();
