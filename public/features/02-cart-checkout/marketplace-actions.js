    // Voice Search & Voice Output
    window.startVoiceSearch = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return toast('🎙️ कृपया सर्च बॉक्स में टाइप करें।');
      const rec = new SR(); rec.lang = 'hi-IN'; toast('🎙️ बोलिए...');
      rec.onresult = (e) => { document.getElementById('searchInp').value = e.results[0][0].transcript; renderAllRows(); };
      rec.start();
    };
    window.speakOffers = () => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance('Self Marketplace में आपका स्वागत है। आज चुनिंदा उत्पादों पर 40 से 50 प्रतिशत छूट और लाइव घड़ी सेल चल रही है।');
      msg.lang = 'hi-IN'; window.speechSynthesis.speak(msg);
      toast('🔊 ऑफ़र सुनाए जा रहे हैं...');
    };

    // Login & Seller Panel
    window.openLoginModal = () => document.getElementById('loginModal').classList.add('open');
    window.closeLoginModal = () => document.getElementById('loginModal').classList.remove('open');
    window.completeLogin = (roleLabel, targetView) => {
      const name = document.getElementById('loginNameInp').value.trim() || ' (Member)';
      loggedUser = { name, role: roleLabel };
      localStorage.setItem('self_user', JSON.stringify({ name, role: roleLabel }));
      localStorage.setItem('self_logged_in', '1');
      localStorage.setItem('self_user_name', name);
      localStorage.setItem('self_active_role', roleLabel);
      const btn = document.getElementById('loginBtn');
      btn.classList.add('logged');
      btn.textContent = '👤 ' + name + ' · Dashboard';
      document.getElementById('sellerPanelWelcome').textContent = `${name} — ${roleLabel} कंट्रोल पैनल`;
      closeLoginModal();
      showView(targetView);
      smApplyLoggedInHeaderAndDashboard(name, roleLabel);
      toast(`✅ लॉगिन सफल: ${name}`);
    };

    window.sellerLaunchSale = () => {
      const title = document.getElementById('sProdName').value.trim();
      const price = Number(document.getElementById('sProdPrice').value);
      const old = Number(document.getElementById('sProdOld').value) || Math.round(price * 1.5);
      const dur = Number(document.getElementById('sProdDur').value);
      if (!title || !price) return alert('प्रोडक्ट का नाम और कीमत भरें।');
      const pct = Math.max(10, Math.round(((old - price) / old) * 100));
      products.unshift({ id: Date.now(), isSale: true, endsAt: Date.now() + dur * 1000, cat: 'Mobiles & Tech', disc: `-${pct}%`, icon: '🔥', bg: '#fef3c7', title, seller: loggedUser ? loggedUser.name : 'Seller', price, old });
      renderTop8(); renderAllRows(); showView('market'); toast('⚡ लाइव घड़ी सेल शुरू हो गई!');
    };

    window.publishFreeOffer = () => {
      const txt = document.getElementById('freeOfferInput').value.trim();
      if (!txt) return alert('ऑफ़र संदेश लिखें।');
      const mq = document.getElementById('freeOfferMarquee');
      mq.innerHTML = `<span class="free-pill">नया निःशुल्क ऑफ़र</span> 🔥 ${txt} &nbsp;&nbsp;|&nbsp;&nbsp; ` + mq.innerHTML;
      document.getElementById('freeOfferInput').value = ''; showView('market'); toast('📢 ऑफ़र पट्टी में जुड़ गया!');
    };

    // Zoom Inspector
    window.openZoom = (id) => {
      const it = products.find((x) => x.id === id); if (!it) return;
      currentZoom = 1; document.getElementById('zoomTarget').style.transform = 'scale(1)';
      document.getElementById('zIcon').textContent = it.icon;
      const mainImage = document.getElementById('zMainImage');
      const mainImageUrl = it.images && it.images.front || it.image;
      mainImage.src = mainImageUrl || '';
      mainImage.hidden = !mainImageUrl;
      document.getElementById('zIcon').hidden = !!mainImageUrl;
      document.getElementById('zName').textContent = it.title;
      document.getElementById('zSeller').textContent = 'विक्रेता: ' + it.seller;
      document.getElementById('zPrice').textContent = it.price === 0 ? 'निःशुल्क सेवा' : `₹${it.price.toLocaleString('en-IN')} (MRP ₹${it.old})`;
      document.getElementById('zBuyBtn').onclick = () => { closeZoomModal(); directCall(it.title, it.seller); };
      const tryOnButton = document.getElementById('zTryonBtn');
      const isTryOnEligible = window.SMVirtualTryon
        && window.SMVirtualTryon.isWearableProduct(it)
        && it.tryOnEnabled !== false;
      tryOnButton.hidden = !isTryOnEligible;
      tryOnButton.onclick = () => {
        closeZoomModal();
        window.SMVirtualTryon.open({ product: it });
      };
      const anglesButton = document.getElementById('z360Btn');
      anglesButton.hidden = !(window.SM360Viewer && window.SM360Viewer.hasAngles(it));
      anglesButton.onclick = () => window.SM360Viewer.open(it);
      const videoButton = document.getElementById('zVideoBtn');
      videoButton.hidden = !it.videoAssetId;
      videoButton.onclick = () => window.SM360Viewer.open(it, 'video');
      document.getElementById('zoomModal').classList.add('open');
    };
    window.closeZoomModal = () => document.getElementById('zoomModal').classList.remove('open');
    window.adjustZoom = (d) => { currentZoom = Math.min(2.2, Math.max(0.6, currentZoom + d)); document.getElementById('zoomTarget').style.transform = `scale(${currentZoom})`; };
    window.resetZoom = () => { currentZoom = 1; document.getElementById('zoomTarget').style.transform = 'scale(1)'; };
    window.SMAddProducts = items => {
      if (!Array.isArray(items) || !items.length) return false;
      products.unshift(...items);
      if (!saveStoreCatalog()) {
        products.splice(0, items.length);
        return false;
      }
      renderTop8();
      renderAllRows();
      return true;
    };

    window.addCart = () => { cartCount++; document.getElementById('cartCount').textContent = cartCount; toast('🛒 Cart (' + cartCount + ')'); };
    window.directCall = (t, s) => { if (t.includes('Passport')) return showView('studio'); alert(`🔔 सीधा संपर्क:\n"${t}" के लिए ${s} को कॉल घंटी भेज दी गई है।`); };
    window.showView = (v) => { document.querySelectorAll('.sub-view').forEach((e) => e.classList.toggle('active', e.id === 'view-' + v)); window.scrollTo(0, 0); };
    document.getElementById('searchInp').oninput = renderAllRows;

    document.getElementById('pFile').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      let source;
      try {
        if (!window.SMImageOptimizer) throw new Error('Photo optimizer मॉड्यूल उपलब्ध नहीं है।');
        const compressed = await window.SMImageOptimizer.optimizeFile(f, { maxDimension: 1200 });
        source = compressed.dataUrl;
        document.getElementById('pFileSizeBadge').textContent =
          `पहले: ${window.SMImageOptimizer.formatBytes(compressed.beforeBytes)} → अब: ${window.SMImageOptimizer.formatBytes(compressed.afterBytes)} ✅`;
      } catch (error) {
        console.error('Unable to optimize passport photo.', error);
        toast(error.message);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('pCanvas'), ctx = c.getContext('2d');
        c.width = 1200; c.height = 850; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1200, 850);
        for (let r = 0; r < 2; r++) for (let col = 0; col < 4; col++) { ctx.drawImage(img, 32 + col * 292, 65 + r * 390, 260, 330); ctx.strokeRect(32 + col * 292, 65 + r * 390, 260, 330); }
      };
      img.src = source;
    };

