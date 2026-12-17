    let cartCount = 0, activeCat = 'All', expandedCats = {}, slideTick = 0, currentZoom = 1, loggedUser = null;
    const tNow = Date.now();

    let products = [
      { id: 1, isSale: true, endsAt: tNow + 7200000, cat: 'Mobiles & Tech', disc: '-50%', icon: '🎧', bg: '#e0f2fe', title: 'Sony WH-1000XM5 (2h सेल)', seller: 'AudioHub Delhi', price: 17490, old: 34990 },
      { id: 2, isSale: true, endsAt: tNow + 86400000, cat: 'Mobiles & Tech', disc: '-40%', icon: '📱', bg: '#eef2ff', title: 'iPhone 15 128GB (1d सेल)', seller: 'Aarav Mobiles', price: 47900, old: 79900 },
      { id: 3, isSale: true, endsAt: tNow + 345600000, cat: 'Fashion & Rental', disc: '-50%', icon: '👑', bg: '#f3e8ff', title: 'ब्राइडल लहंगा रेंटल (4d सेल)', seller: 'Royal Rental', price: 499, old: 999 },
      
      { id: 5, isSale: true, endsAt: tNow + 86400000, cat: 'Fashion & Rental', disc: '-50%', icon: '💇‍♀️', bg: '#fce7f3', title: 'ब्राइडल मेकअप व चोटी', seller: 'Priya Parlour', price: 499, old: 999 },
      { id: 6, isSale: true, endsAt: tNow + 345600000, cat: 'Services & Kirana', disc: '-40%', icon: '🪔', bg: '#ffedd5', title: 'पूजा-पाठ पंडित व किट', seller: 'शास्त्री जी', price: 451, old: 750 },
      { id: 7, isSale: true, endsAt: tNow + 7200000, cat: 'Mobiles & Tech', disc: '-49%', icon: '⌚', bg: '#e0e7ff', title: 'Galaxy Watch 6 Classic', seller: 'GadgetWorld', price: 18999, old: 36999 },
      { id: 8, isSale: true, endsAt: tNow + 86400000, cat: 'Fashion & Rental', disc: '-60%', icon: '🧥', bg: '#f1f5f9', title: 'Winter Fleece Hoodie', seller: 'KalaStreet', price: 799, old: 1999 },

      { id: 11, cat: 'Mobiles & Tech', disc: '-25%', icon: '🔋', bg: '#e0f2fe', title: '20000mAh PowerBank', seller: 'Metro Telecom', price: 1299, old: 1799 },
      { id: 12, cat: 'Mobiles & Tech', disc: '-30%', icon: '📲', bg: '#eef2ff', title: 'OnePlus Nord CE4 5G', seller: 'City Mobile', price: 21999, old: 29999 },
      { id: 13, cat: 'Mobiles & Tech', disc: '-40%', icon: '🔌', bg: '#dcfce7', title: '65W Fast Charger', seller: 'Gadget Point', price: 899, old: 1499 },
      { id: 14, cat: 'Mobiles & Tech', disc: '-35%', icon: '🎧', bg: '#fce7f3', title: 'Buds Pro TWS', seller: 'SoundZone', price: 1499, old: 2299 },
      { id: 15, cat: 'Mobiles & Tech', disc: '-49%', icon: '⌚', bg: '#e0e7ff', title: 'Galaxy Watch 6', seller: 'GadgetWorld', price: 18999, old: 36999 },
      { id: 16, cat: 'Mobiles & Tech', disc: '-42%', icon: '🔊', bg: '#fef3c7', title: 'JBL Party Speaker', seller: 'AudioHub', price: 11500, old: 19999 },
      { id: 17, cat: 'Mobiles & Tech', disc: '-38%', icon: '💻', bg: '#e2e8f0', title: 'ASUS VivoBook i5', seller: 'TechMart', price: 42990, old: 68990 },
      { id: 18, cat: 'Mobiles & Tech', disc: '-45%', icon: '📷', bg: '#dbeafe', title: '4K Smart Wi-Fi Cam', seller: 'SafeHome', price: 1599, old: 2899 },

      { id: 21, cat: 'Fashion & Rental', disc: '-60%', icon: '🧥', bg: '#f1f5f9', title: 'Winter Fleece Hoodie', seller: 'KalaStreet', price: 799, old: 1999 },
      { id: 22, cat: 'Fashion & Rental', disc: '-61%', icon: '👟', bg: '#fee2e2', title: 'Nike Air Running Shoes', seller: 'Kabir Shoes', price: 3499, old: 8995 },
      { id: 23, cat: 'Fashion & Rental', disc: '-50%', icon: '👗', bg: '#fce7f3', title: 'बनारसी सिल्क साड़ी', seller: 'राजधानी वस्त्र', price: 1499, old: 2999 },
      { id: 24, cat: 'Fashion & Rental', disc: 'Rental', icon: '🤵', bg: '#f3e8ff', title: 'दूल्हा शेरवानी रेंटल', seller: 'Royal Rental', price: 799, old: 2000 },
      { id: 25, cat: 'Fashion & Rental', disc: 'Rental', icon: '💍', bg: '#fef3c7', title: 'ब्राइडल ज्वेलरी सेट', seller: 'Alankar Hub', price: 399, old: 1200 },
      { id: 26, cat: 'Fashion & Rental', disc: '-45%', icon: '👜', bg: '#ffedd5', title: 'लेदर ऑफिस बैग', seller: 'Craft India', price: 899, old: 1699 },
      { id: 27, cat: 'Fashion & Rental', disc: '-50%', icon: '🕶️', bg: '#e0f2fe', title: 'UV Polarized चश्मा', seller: 'Optic Care', price: 499, old: 999 },
      { id: 28, cat: 'Fashion & Rental', disc: '-40%', icon: '🧣', bg: '#dcfce7', title: 'कश्मीरी गर्म शॉल', seller: 'Winter Mart', price: 699, old: 1199 },

      { id: 31, cat: 'Services & Kirana', disc: '-30%', icon: '👔', bg: '#dcfce7', title: 'ड्राई क्लीनिंग पैक', seller: 'Sparkle Clean', price: 149, old: 220 },
      { id: 32, cat: 'Services & Kirana', disc: 'Fresh', icon: '🛒', bg: '#dcfce7', title: 'शुद्ध राशन व दाल किट', seller: 'शर्मा किराना', price: 1450, old: 1750 },
      { id: 33, cat: 'Services & Kirana', disc: 'Live', icon: '🪔', bg: '#ffedd5', title: 'पंडित जी व पूजा किट', seller: 'शास्त्री जी', price: 451, old: 750 },
      { id: 34, cat: 'Services & Kirana', disc: 'Direct', icon: '🔧', bg: '#fef3c7', title: 'AC / फ्रिज रिपेयर', seller: 'विकास मैकेनिक', price: 249, old: 499 },
      { id: 35, cat: 'Services & Kirana', disc: '24x7', icon: '🚑', bg: '#fee2e2', title: 'आपातकालीन एम्बुलेंस', seller: 'Seva Kendra', price: 0, old: 500 },
      { id: 36, cat: 'Services & Kirana', disc: '-50%', icon: '🧴', bg: '#fce7f3', title: 'हर्बल फेशियल किट', seller: 'PureSkin', price: 349, old: 699 },
      { id: 37, cat: 'Services & Kirana', disc: '-45%', icon: '💅', bg: '#f3e8ff', title: 'मेहंदी व नेल आर्ट', seller: 'नेहा स्टूडियो', price: 399, old: 750 },
      { id: 38, cat: 'Services & Kirana', disc: '-52%', icon: '🚲', bg: '#e0f2fe', title: 'Hybrid Gear Cycle', seller: 'अमित (Owner)', price: 5800, old: 12000 }
    ];

    const storeProductKey = 'self_marketplace_products';
    const storeSlugify = value => String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-|-$/g, '');
    const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
    window.SMStoreSlugify = storeSlugify;
    try {
      const savedProducts = JSON.parse(localStorage.getItem(storeProductKey) || '[]');
      if (!Array.isArray(savedProducts)) throw new Error('Stored product catalog is invalid.');
      const restored = savedProducts.filter(item =>
        item && Number.isFinite(Number(item.id)) && typeof item.title === 'string'
        && typeof item.seller === 'string' && typeof item.cat === 'string'
      ).map(item => ({
        ...item,
        id: Number(item.id),
        image: typeof item.image === 'string' && /^(data:image\/|https?:\/\/|\/)/i.test(item.image) ? item.image : '',
        bg: typeof item.bg === 'string' && /^#[0-9a-f]{6}$/i.test(item.bg) ? item.bg : '#dcfce7',
        images: item.images && typeof item.images === 'object' ? item.images : (item.image ? { front: item.image } : {}),
        videoAssetId: typeof item.videoAssetId === 'string' ? item.videoAssetId : '',
        storeSlug: storeSlugify(item.storeSlug || item.seller)
      }));
      const savedIds = new Set(restored.map(item => String(item.id)));
      products = [...restored, ...products.filter(item => !savedIds.has(String(item.id)))];
    } catch (error) {
      console.error('Unable to load saved storefront products.', error);
    }
    function saveStoreCatalog() {
      try {
        localStorage.setItem(storeProductKey, JSON.stringify(products.map(item => ({
          id: item.id,
          title: item.title,
          seller: item.seller,
          cat: item.cat,
          icon: item.icon,
          image: item.image || '',
          images: item.images && typeof item.images === 'object' ? item.images : (item.image ? { front: item.image } : {}),
          videoAssetId: item.videoAssetId || '',
          sku: item.sku || '',
          hsn: item.hsn || '',
          gst: Number(item.gst) || 0,
          colorSize: item.colorSize || '',
          description: item.description || '',
          price: Number(item.price) || 0,
          old: Number(item.old) || 0,
          stock: item.stock || '',
          bg: /^#[0-9a-f]{6}$/i.test(item.bg || '') ? item.bg : '#dcfce7',
          storeSlug: storeSlugify(item.storeSlug || item.seller),
          tryOnEnabled: item.tryOnEnabled !== false,
          isSale: !!item.isSale,
          disc: item.disc || ''
        }))));
        return true;
      } catch (error) {
        console.error('Unable to save storefront product catalog.', error);
        return false;
      }
    }
    saveStoreCatalog();
    window.SMMarketplaceProducts = () => products.map(product => ({
      id: product.id,
      title: product.title,
      seller: product.seller,
      cat: product.cat,
      icon: product.icon,
      image: product.image || '',
      images: product.images && typeof product.images === 'object' ? product.images : (product.image ? { front: product.image } : {}),
      videoAssetId: product.videoAssetId || '',
      tryOnEnabled: product.tryOnEnabled
    }));

