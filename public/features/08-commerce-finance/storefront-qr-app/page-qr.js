
    let activeQrUrl = '';
    window.openQrModal = (mode, customShop) => {
      const origin = window.location.origin;
      if (mode === 'shop' && customShop) {
        activeQrUrl = origin + '/shop/' + encodeURIComponent(customShop);
        document.getElementById('qrModalTitle').textContent = '🏪 ' + customShop + ' — डायरेक्ट दुकान QR';
        document.getElementById('qrSubtitle').textContent = 'इस QR कोड को स्कैन करते ही किसी भी ब्राउज़र में सीधे "' + customShop + '" की दुकान खुलेगी:';
      } else {
        activeQrUrl = origin + '/';
        document.getElementById('qrModalTitle').textContent = '📱 Self. सुपर-ऐप QR कोड (मोबाइल पर खोलें)';
        document.getElementById('qrSubtitle').textContent = 'एक ही Wi-Fi पर जुड़े दूसरे मोबाइल के कैमरे से स्कैन करें (localhost की जगह कंप्यूटर का IP डालकर भी खोल सकते हैं):';
      }
      document.getElementById('qrUrlBox').textContent = activeQrUrl;
      document.getElementById('qrImg').src = 'https://api.qrserver.com/v1/create-qr-code/?size=240x240&color=1e1b4b&bgcolor=ffffff&margin=8&data=' + encodeURIComponent(activeQrUrl);
      document.getElementById('qrModal').classList.add('open');
    };
    window.generateSellerQr = () => {
      const shopInput = document.querySelector('#self-dashboard-mount [data-form="qr"] #shopSlugInp')
        || document.querySelector('#view-studio.active #studioShopSlugInp')
        || document.querySelector('#view-foundation.active #shopSlugInp')
        || document.getElementById('shopSlugInp');
      const sellerName = loggedUser ? loggedUser.name : localStorage.getItem('self_user_name') || 'Seller';
      const s = (shopInput && shopInput.value.trim()) || sellerName || 'My-Shop';
      const storeSlug = storeSlugify(s);
      try {
        localStorage.setItem('self_store_slug', storeSlug);
      } catch (error) {
        console.error('Unable to save the storefront name.', error);
        toast('दुकान का नाम सेव नहीं हो सका।');
      }
      products.forEach(product => {
        if (product.seller === sellerName) product.storeSlug = storeSlug;
      });
      if (!saveStoreCatalog()) toast('दुकान के उत्पाद सेव नहीं हो सके।');
      openQrModal('shop', s);
    };
    window.copyQrLink = () => {
      navigator.clipboard && navigator.clipboard.writeText(activeQrUrl);
      toast('📋 लिंक कॉपी हो गया: ' + activeQrUrl);
    };
    window.downloadQrPng = () => {
      const a = document.createElement('a');
      a.href = document.getElementById('qrImg').src;
      a.target = '_blank';
      a.download = 'Self-QR-Code.png';
      a.click();
    };
    // यदि कोई ?shop= लिंक या QR कोड से सीधे दुकान खोले
    (function checkDirectShopParam() {
      const sp = new URLSearchParams(window.location.search).get('shop');
      if (sp) {
        document.getElementById('lTag').textContent = '🏪 DIRECT VERIFIED STOREFRONT';
        document.getElementById('lTitle').textContent = sp + ' — डायरेक्ट ऑनलाइन दुकान';
        document.getElementById('lDesc').textContent = 'आप सीधे "' + sp + '" की दुकान देख रहे हैं • 0% कमीशन • सीधा संपर्क।';
        document.getElementById('searchInp').value = sp.replace(/-/g, ' ');
        setTimeout(() => { if (typeof renderAllRows === 'function') renderAllRows(); }, 200);
      }
    })();
