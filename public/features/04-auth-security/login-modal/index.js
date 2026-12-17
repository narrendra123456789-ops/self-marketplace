(function() {
  function openFreshLogin() {
    let m = document.getElementById('sm-fresh-login');
    if (m) { m.style.display = 'flex'; return; }
    m = document.createElement('div');
    m.id = 'sm-fresh-login';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(6,95,70,0.38);z-index:99999;display:flex;align-items:center;justify-content:center;';
    m.innerHTML = `
      <div style="background:#fff;padding:20px;border-radius:12px;width:90%;max-width:340px;font-family:sans-serif;">
        <h3 style="margin:0 0 12px;color:#0f766e;">Self. Fresh Login</h3>
        <input id="smName" placeholder="Apna Naam likhein" style="width:100%;padding:10px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <input id="smPhone" placeholder="10-ankon ka Mobile Number" style="width:100%;padding:10px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <input id="smOtp" placeholder="Demo OTP: 2026" style="width:100%;padding:10px;margin-bottom:12px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <button id="smDoLogin" style="width:100%;padding:10px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Verify & Login</button>
        <button onclick="document.getElementById('sm-fresh-login').style.display='none'" style="width:100%;padding:8px;margin-top:6px;background:#dcfce7;color:#166534;border:none;border-radius:8px;cursor:pointer;">Band Karein</button>
      </div>
    `;
    document.body.appendChild(m);
    document.getElementById('smDoLogin').onclick = () => {
      const name = document.getElementById('smName').value.trim();
      const phone = document.getElementById('smPhone').value.trim();
      const otp = document.getElementById('smOtp').value.trim();
      if (!name || otp !== '2026') { alert('Sahi Naam aur OTP (2026) dalein'); return; }
      localStorage.setItem('self_user', JSON.stringify({ name }));
      localStorage.setItem('self_logged_in', '1');
      localStorage.setItem('self_user_name', name);
      localStorage.setItem('self_user_phone', phone);
      m.style.display = 'none';
      const roleNameInput = document.getElementById('loginNameInp');
      if (!roleNameInput || typeof window.openLoginModal !== 'function') {
        throw new Error('Post-login role selection is unavailable.');
      }
      roleNameInput.value = name;
      window.openLoginModal();
    };
  }

  window.openSelfLogin = openFreshLogin;
  window.openSelfDashboard = () => {
    const userName = localStorage.getItem('self_user_name');
    const roleName = localStorage.getItem('self_active_role') || 'ग्राहक';
    const panel = document.getElementById('self-dashboard-mount');
    if (!userName) return;
    if (window.showSelfDashboard) window.showSelfDashboard(userName, roleName);
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  window.handleHeaderAuthClick = () => {
    if (localStorage.getItem('self_logged_in') === '1' && localStorage.getItem('self_user_name')) {
      window.openSelfDashboard();
      return;
    }
    openFreshLogin();
  };

  const headerButton = document.getElementById('loginBtn');
  if (headerButton) {
    const userName = localStorage.getItem('self_user_name');
    const isLoggedIn = localStorage.getItem('self_logged_in') === '1' && !!userName;
    headerButton.classList.toggle('logged', isLoggedIn);
    headerButton.textContent = isLoggedIn ? `👤 ${userName} · Dashboard` : 'Login';
    headerButton.onclick = window.handleHeaderAuthClick;
  }
})();
