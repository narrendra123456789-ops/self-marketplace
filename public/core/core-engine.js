// केंद्रीय साझा इंजन (एक कोड - एक जगह)
window.SelfCore = {
  lang: localStorage.getItem('self_lang') || 'hi-IN',
  bannedWords: ["चोर","चोरी","डकैत","बदमाश","गुंडा","सुपारी","हथियार","तस्कर","नशा","ड्रग्स","जुआ","सट्टा","thief","robber","gangster","hitman","weapon","smuggler","drugs","gambling","scammer","fraud"],
  validateRole(txt) {
    const clean = (txt || '').toLowerCase().trim();
    if (!clean) return { ok: false, msg: 'कृपया रोल या पेशा लिखें।' };
    const bad = this.bannedWords.find(w => clean.includes(w));
    if (bad) return { ok: false, msg: `🚫 अवैध रोल प्रतिबंधित: "${bad}" की अनुमति नहीं है।` };
    return { ok: true };
  },
  maskPhone(num) {
    const s = String(num || '9876543210');
    return s.slice(0, 2) + 'XXXXXX' + s.slice(-2);
  },
  speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = this.lang;
    window.speechSynthesis.speak(u);
  },
  openModal(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (el.classList.contains('modal-bg')) el.classList.add('open');
    el.style.display = 'flex';
    return true;
  },
  closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    el.classList.remove('open');
    el.style.display = 'none';
    return true;
  }
};
