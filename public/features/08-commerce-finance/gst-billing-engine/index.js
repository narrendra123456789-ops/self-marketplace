(function() {
  const styles = `
    .sm-gst-modal { position:fixed; inset:0; z-index:10030; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.38); }
    .sm-gst-modal.open { display:flex; }
    .sm-gst-dialog { width:min(520px,100%); max-height:90vh; overflow:auto; background:#fff; color:#166534; border:1px solid #bbf7d0; border-radius:14px; padding:14px; box-shadow:0 12px 36px rgba(22,101,52,.18); }
    .sm-gst-dialog h2 { margin:0 0 10px; font-size:1.05rem; }
    .sm-gst-dialog [data-gst-close] { border:0; border-radius:7px; padding:6px 9px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-gst-field { display:block; width:100%; margin:7px 0; padding:8px; border:1px solid #bbf7d0; border-radius:7px; color:#166534; }
    .sm-gst-actions { display:flex; gap:7px; }
    .sm-gst-actions button { flex:1; border:0; border-radius:8px; padding:9px; background:#166534; color:#fff; font-weight:800; cursor:pointer; }
    .sm-gst-summary { background:#dcfce7; border-radius:8px; padding:8px; margin:9px 0; font-size:.84rem; }
  `;
  if (!document.getElementById('sm-gst-styles')) {
    const style = document.createElement('style');
    style.id = 'sm-gst-styles';
    style.textContent = styles;
    document.head.appendChild(style);
  }
  const key = () => 'self_gst_bills_' +
    encodeURIComponent(localStorage.getItem('self_user_name') || 'guest') + '_' +
    encodeURIComponent(localStorage.getItem('self_active_role') || 'ग्राहक');
  function getBills() {
    try {
      const bills = JSON.parse(localStorage.getItem(key()) || '[]');
      return Array.isArray(bills) ? bills : [];
    } catch (error) {
      console.error('Unable to read GST billing history.', error);
      return [];
    }
  }
  function summary() {
    const bills = getBills();
    return { count: bills.length, total: bills.reduce((sum, bill) => sum + Number(bill.total || 0), 0) };
  }
  function notify(message) {
    if (typeof window.toast === 'function') window.toast(message);
    else window.alert(message);
  }
  function open() {
    let modal = document.getElementById('sm-gst-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sm-gst-modal';
      modal.className = 'sm-gst-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `<section class="sm-gst-dialog">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h2>GST बिलिंग व खाता</h2><button type="button" data-gst-close aria-label="Close">✕</button>
      </div>
      <div class="sm-gst-summary" data-gst-summary></div>
      <form data-gst-form>
        <input class="sm-gst-field" name="customer" required placeholder="ग्राहक का नाम">
        <input class="sm-gst-field" name="item" required placeholder="प्रोडक्ट / सेवा">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <input class="sm-gst-field" name="amount" required type="number" min="0.01" step="0.01" placeholder="कर से पहले राशि ₹">
          <select class="sm-gst-field" name="rate"><option value="0">GST 0%</option><option value="5">GST 5%</option><option value="12">GST 12%</option><option value="18" selected>GST 18%</option><option value="28">GST 28%</option></select>
        </div>
        <button class="sm-dash-submit" type="submit">बिल सेव करें</button>
      </form>
      <p data-gst-message aria-live="polite"></p>
    </section>`;
    modal.classList.add('open');
    updateSummary(modal);
    modal.onclick = event => {
      if (event.target === modal || event.target.closest('[data-gst-close]')) modal.classList.remove('open');
    };
    modal.onsubmit = event => {
      if (!event.target.matches('[data-gst-form]')) return;
      event.preventDefault();
      const form = event.target;
      const values = new FormData(form);
      const amount = Number(values.get('amount'));
      const rate = Number(values.get('rate'));
      if (!Number.isFinite(amount) || amount <= 0) {
        modal.querySelector('[data-gst-message]').textContent = 'राशि सही भरें।';
        return;
      }
      const bill = {
        id: Date.now(),
        customer: String(values.get('customer')).trim(),
        item: String(values.get('item')).trim(),
        amount,
        rate,
        tax: Math.round(amount * rate) / 100,
        total: Math.round(amount * (1 + rate / 100) * 100) / 100,
        createdAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(key(), JSON.stringify([bill, ...getBills()]));
      } catch (error) {
        console.error('Unable to save GST bill.', error);
        modal.querySelector('[data-gst-message]').textContent = 'बिल इस डिवाइस पर सेव नहीं हो सका।';
        return;
      }
      modal.querySelector('[data-gst-message]').textContent = `बिल सेव हुआ • GST ₹${bill.tax.toFixed(2)} • कुल ₹${bill.total.toFixed(2)}`;
      form.reset();
      updateSummary(modal);
      document.dispatchEvent(new CustomEvent('self-gst-updated'));
    };
  }
  function updateSummary(modal) {
    const current = summary();
    const target = modal.querySelector('[data-gst-summary]');
    if (target) target.textContent = `${current.count} बिल • कुल बिक्री ₹${current.total.toLocaleString('en-IN')}`;
  }
  window.SMGstBilling = { open, summary };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['08-commerce-finance_gst-billing-engine'] = { active: true, init() {}, open };
})();
