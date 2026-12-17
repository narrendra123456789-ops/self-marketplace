(function() {
  const styles = `
    .sm-shop-products { max-width:1100px; margin:16px auto; padding:0 12px 24px; color:#166534; }
    .sm-shop-products h2 { margin:0 0 10px; font-size:1.15rem; }
    .sm-shop-product-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:10px; }
    .sm-shop-product { min-width:0; padding:12px; border:1px solid #bbf7d0; border-radius:12px; background:#fff; box-shadow:0 3px 10px rgba(22,101,52,.06); }
    .sm-shop-product img,.sm-shop-product-icon { display:grid; width:100%; height:150px; place-items:center; object-fit:contain; border-radius:8px; background:#f0fdf4; font-size:3rem; }
    .sm-shop-product h3 { margin:8px 0 4px; color:#166534; font-size:.95rem; }
    .sm-shop-product p { margin:3px 0 8px; color:#4b6b56; font-size:.8rem; }
    .sm-shop-product-actions { display:flex; flex-wrap:wrap; gap:7px; }
    .sm-shop-product-actions a { display:inline-flex; align-items:center; justify-content:center; flex:1 1 115px; padding:7px 9px; border:1px solid #166534; border-radius:8px; background:#166534; color:#fff; font-size:.76rem; font-weight:800; text-decoration:none; }
    .sm-shop-empty { padding:12px; border:1px solid #dcfce7; border-radius:9px; background:#f0fdf4; color:#166534; font-size:.85rem; }
  `;
  const style = document.createElement('style');
  style.textContent = styles;
  document.head.appendChild(style);

  const catalogKey = 'self_marketplace_products';
  const slugify = value => String(value || '').normalize('NFKC').toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-|-$/g, '');
  const root = document.getElementById('shopCatalog');
  if (!root) return;

  const routeSlug = decodeURIComponent(location.pathname.replace(/^\/shop\/?/, ''))
    || new URLSearchParams(location.search).get('shop') || '';
  const shopSlug = slugify(routeSlug);
  const title = document.getElementById('shopTitle');
  if (title && routeSlug) title.textContent = routeSlug.replace(/-/g, ' ');
  root.className = 'sm-shop-products';

  let catalog;
  try {
    catalog = JSON.parse(localStorage.getItem(catalogKey) || '[]');
    if (!Array.isArray(catalog)) throw new Error('Stored storefront catalog is invalid.');
  } catch (error) {
    console.error('Unable to load the storefront catalog.', error);
    root.textContent = 'दुकान के उत्पाद अभी लोड नहीं हो सके।';
    return;
  }

  const products = catalog.filter(product =>
    product && typeof product.title === 'string'
    && slugify(product.storeSlug || product.seller) === shopSlug
  );
  const heading = document.createElement('h2');
  heading.textContent = 'दुकान के उत्पाद';
  root.appendChild(heading);
  if (!products.length) {
    const empty = document.createElement('p');
    empty.className = 'sm-shop-empty';
    empty.textContent = 'इस दुकान के उत्पाद अभी उपलब्ध नहीं हैं।';
    root.appendChild(empty);
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'sm-shop-product-grid';
  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'sm-shop-product';
    const imageIsSafe = typeof product.image === 'string'
      && /^(data:image\/|https?:\/\/|\/)/i.test(product.image);
    if (imageIsSafe && product.image) {
      const image = document.createElement('img');
      image.src = product.image;
      image.alt = product.title;
      card.appendChild(image);
    } else {
      const icon = document.createElement('div');
      icon.className = 'sm-shop-product-icon';
      icon.textContent = product.icon || '🛍️';
      card.appendChild(icon);
    }

    const productTitle = document.createElement('h3');
    productTitle.textContent = product.title;
    card.appendChild(productTitle);
    const details = document.createElement('p');
    details.textContent = `${product.cat || ''} · ₹${Number(product.price || 0).toLocaleString('en-IN')}`;
    card.appendChild(details);

    const actions = document.createElement('div');
    actions.className = 'sm-shop-product-actions';
    const purchase = document.createElement('a');
    purchase.href = `/?product=${encodeURIComponent(product.id)}`;
    purchase.textContent = /रेंट|रेंटल|किराए|\brent(?:al)?\b/i.test(product.title)
      ? 'किराए पर लें'
      : 'खरीदें';
    actions.appendChild(purchase);

    const eligible = window.SMVirtualTryon
      && window.SMVirtualTryon.isWearableProduct(product)
      && product.tryOnEnabled !== false;
    if (eligible) {
      const tryOn = document.createElement('button');
      tryOn.type = 'button';
      tryOn.className = 'sm-tryon-product-button';
      tryOn.textContent = 'पहनकर देखें';
      tryOn.addEventListener('click', () => window.SMVirtualTryon.open({ product }));
      actions.appendChild(tryOn);
    }
    if (window.SM360Viewer && window.SM360Viewer.hasAngles(product)) {
      const viewer = document.createElement('button');
      viewer.type = 'button';
      viewer.className = 'sm-tryon-product-button';
      viewer.textContent = '360° / 3D देखें';
      viewer.addEventListener('click', () => window.SM360Viewer.open(product));
      actions.appendChild(viewer);
    }
    if (product.videoAssetId) {
      const video = document.createElement('button');
      video.type = 'button';
      video.className = 'sm-tryon-product-button';
      video.textContent = '▶ वीडियो';
      video.addEventListener('click', () => window.SM360Viewer.open(product, 'video'));
      actions.appendChild(video);
    }
    card.appendChild(actions);
    grid.appendChild(card);
  });
  root.appendChild(grid);
})();
