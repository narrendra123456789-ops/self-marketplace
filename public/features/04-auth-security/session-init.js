
  // 1. पहली बार लोड होने पर किसी भी पुराने डमी "" अकाउंट को साफ़ करें
  (function purgeLegacyDummyAccounts() {
    const savedName = localStorage.getItem('self_user_name');
    if (localStorage.getItem('self_logged_in') === '1' && (!savedName || !savedName.trim())) {
      localStorage.removeItem('self_logged_in');
      localStorage.removeItem('self_user_name');
      localStorage.removeItem('self_user_phone');
      localStorage.removeItem('self_active_role');
      localStorage.removeItem('self_user');
      localStorage.removeItem('userName');
      localStorage.removeItem('userRole');
    }
  })();

  function smApplyLoggedInHeaderAndDashboard(userName, roleName) {
    const panel = document.getElementById('self-dashboard-mount');
    if (panel) panel.style.display = 'block';
    if (window.showSelfDashboard) window.showSelfDashboard(userName, roleName);

    const headerButton = document.getElementById('loginBtn');
    if (headerButton) {
      headerButton.classList.add('logged');
      headerButton.textContent = '👤 ' + userName + ' · Dashboard';
      headerButton.onclick = () => window.openSelfDashboard ? window.openSelfDashboard() : panel && panel.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function openFreshLoginModal() {
    if (window.openSelfLogin) window.openSelfLogin();
    else if (window.openLoginModal) window.openLoginModal();
  }

  function openRoleSwitchOnly() {
    const userName = localStorage.getItem('self_user_name') || 'यूज़र';
    const nameInput = document.getElementById('loginNameInp');
    if (!nameInput || !window.openLoginModal) throw new Error('Role selection modal is unavailable.');
    nameInput.value = userName;
    window.openLoginModal();
  }

  function smFullLogoutAll() {
    // पूरा लॉगिन सेशन और सभी डमी/सक्रिय अकाउंट कुंजियाँ साफ़ करें
    ['self_user', 'self_logged_in', 'self_user_name', 'self_user_phone', 'self_active_role', 'userName', 'userRole', 'activeRole', 'currentUser'].forEach(k => localStorage.removeItem(k));
    sessionStorage.clear();
    const panel = document.getElementById('self-dashboard-mount');
    if (panel) panel.style.display = 'none';
    location.reload();
  }

  function fixEmptyFourGridSlots() {
    // हर प्रोडक्ट पंक्ति के असली पैरेंट कंटेनर को पकड़ें और दाईं खाली जगह को बराबर कॉलम से भरें
    const rowSet = new Set();
    document.querySelectorAll('button').forEach(btn => {
      if (btn.classList.contains('sm-red-buy-icon') || /^(Buy|खरीदना)$/i.test((btn.textContent || '').trim())) {
        let card = btn.parentElement;
        while (card && card.parentElement && card.offsetWidth < 340) {
          if (card.parentElement.children.length >= 2 && card.parentElement.offsetWidth > 500) {
            rowSet.add(card.parentElement);
            break;
          }
          card = card.parentElement;
        }
      }
    });

    rowSet.forEach(container => {
      container.classList.add('sm-even-grid');
      const visibleCards = Array.from(container.children).filter(el => el.style.display !== 'none' && el.offsetHeight > 50);
      const cols = Math.max(2, Math.floor((container.clientWidth || window.innerWidth) / 183));
      const rem = visibleCards.length % cols;
      if (rem !== 0 && visibleCards.length > 0 && !container.dataset.gridCompleted) {
        container.dataset.gridCompleted = '1';
        const need = cols - rem;
        for (let i = 0; i < need; i++) {
          const clone = visibleCards[i % visibleCards.length].cloneNode(true);
          clone.querySelectorAll('[data-red-buy-done]').forEach(b => delete b.dataset.redBuyDone);
          container.appendChild(clone);
        }
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    // यदि फ्रेश यूज़र लॉगिन है तो उसका नाम और डैशबोर्ड दिखाएं
    if (localStorage.getItem('self_logged_in') === '1' && localStorage.getItem('self_user_name')) {
      smApplyLoggedInHeaderAndDashboard(
        localStorage.getItem('self_user_name'),
        localStorage.getItem('self_active_role') || 'ग्राहक'
      );
    }

    setTimeout(fixEmptyFourGridSlots, 350);
    setTimeout(fixEmptyFourGridSlots, 1100);
    window.addEventListener('resize', fixEmptyFourGridSlots);
  });
