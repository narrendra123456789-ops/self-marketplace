(function() {
  function openFreshLogin() {
    let m = document.getElementById('sm-fresh-login');
    if (m) { m.style.display = 'flex'; return; }
    m = document.createElement('div');
    m.id = 'sm-fresh-login';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;';
    m.innerHTML = `
      <div style="background:#fff;padding:20px;border-radius:12px;width:90%;max-width:340px;font-family:sans-serif;">
        <h3 style="margin:0 0 12px;color:#0f766e;">Self. Fresh Login</h3>
        <input id="smName" placeholder="Apna Naam likhein" style="width:100%;padding:10px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <input id="smPhone" placeholder="10-ankon ka Mobile Number" style="width:100%;padding:10px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <input id="smOtp" placeholder="Demo OTP: 2026" style="width:100%;padding:10px;margin-bottom:12px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">
        <button id="smDoLogin" style="width:100%;padding:10px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Verify & Login</button>
        <button onclick="document.getElementById('sm-fresh-login').style.display='none'" style="width:100%;padding:8px;margin-top:6px;background:#e2e8f0;border:none;border-radius:8px;cursor:pointer;">Band Karein</button>
      </div>
    `;
    document.body.appendChild(m);
    document.getElementById('smDoLogin').onclick = () => {
      const name = document.getElementById('smName').value.trim();
      const otp = document.getElementById('smOtp').value.trim();
      if (!name || otp !== '2026') { alert('Sahi Naam aur OTP (2026) dalein'); return; }
      localStorage.setItem('self_user', JSON.stringify({ name }));
      m.style.display = 'none';
      alert('Swagat hai ' + name + '! Login safal raha.');
      location.reload();
    };
  }

  setInterval(() => {
    const u = JSON.parse(localStorage.getItem('self_user') || 'null');
    document.querySelectorAll('header button, nav button, header a').forEach(btn => {
      const t = (btn.textContent || '').trim();
      if (/^(Login|Sign In|लॉगिन)$/i.test(t) || (u && t === u.name)) {
        if (u) btn.textContent = u.name + ' (Logout)';
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (u) { localStorage.removeItem('self_user'); location.reload(); }
          else openFreshLogin();
        };
      }
    });
  }, 700);
})();
