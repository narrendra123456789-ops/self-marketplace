(function() {
  const styles = `
    .sm-gst-modal { position:fixed; inset:0; z-index:10030; display:none; align-items:center; justify-content:center; padding:12px; background:rgba(22,101,52,.38); }
    .sm-gst-modal.open { display:flex; }
    .sm-gst-dialog { width:min(600px,100%); max-height:90vh; overflow:auto; background:#fff; color:#166534; border:1px solid #bbf7d0; border-radius:14px; padding:14px; box-shadow:0 12px 36px rgba(22,101,52,.18); }
    .sm-gst-dialog h2 { margin:0 0 10px; font-size:1.05rem; }
    .sm-gst-dialog [data-gst-close] { border:0; border-radius:7px; padding:6px 9px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; }
    .sm-gst-field { display:block; width:100%; margin:7px 0; padding:8px; border:1px solid #bbf7d0; border-radius:7px; color:#166534; }
    .sm-gst-actions { display:flex; flex-wrap:wrap; gap:7px; margin-top:8px; }
    .sm-gst-actions button { flex:1 1 180px; border:0; border-radius:8px; padding:9px; background:#166534; color:#fff; font-weight:800; cursor:pointer; }
    .sm-gst-summary { background:#dcfce7; border-radius:8px; padding:8px; margin:9px 0; font-size:.84rem; }
    .sm-gst-history { display:grid; gap:6px; margin-top:8px; }
    .sm-gst-history-row { display:flex; justify-content:space-between; align-items:center; gap:8px; border:1px solid #dcfce7; border-radius:8px; padding:7px; font-size:.78rem; }
    .sm-gst-history-row button { border:1px solid #bbf7d0; border-radius:7px; padding:5px 8px; background:#dcfce7; color:#166534; font-weight:800; cursor:pointer; white-space:nowrap; }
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
  const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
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
  function gstComponents(taxableValue, rate, isInterState) {
    const tax = Math.round(taxableValue * rate) / 100;
    const first = Math.round(tax * 100) / 200;
    return {
      tax,
      cgst: isInterState ? 0 : first,
      sgst: isInterState ? 0 : Math.round((tax - first) * 100) / 100,
      igst: isInterState ? tax : 0
    };
  }
  function exportBill(bill) {
    const components = gstComponents(Number(bill.amount || bill.taxableValue || 0), Number(bill.rate || 0), !!bill.isInterState);
    const taxableValue = Number(bill.amount || bill.taxableValue || 0);
    const total = Number(bill.total || taxableValue + components.tax);
    const date = String(bill.date || bill.createdAt || new Date().toISOString()).slice(0, 10);
    const [year, month, day] = date.split('-');
    const invoiceDate = `${day}-${month}-${year}`;
    const invoiceNumber = String(bill.invoiceNumber || `SELF-${bill.id || Date.now()}`);
    const item = {
      num: 1,
      itm_det: {
        hsn_sc: String(bill.hsn || ''),
        txval: taxableValue,
        rt: Number(bill.rate || 0),
        iamt: components.igst,
        camt: components.cgst,
        samt: components.sgst,
        csamt: 0
      }
    };
    const invoice = {
      inum: invoiceNumber,
      idt: invoiceDate,
      val: total,
      pos: String(bill.placeOfSupply || ''),
      rchrg: 'N',
      inv_typ: 'R',
      itms: [item]
    };
    const result = {
      gstin: String(bill.sellerGSTIN || ''),
      fp: `${month}${year}`,
      b2b: bill.buyerGSTIN ? [{
        ctin: String(bill.buyerGSTIN),
        inv: [invoice]
      }] : [],
      b2cs: bill.buyerGSTIN ? [] : [{
        sply_ty: bill.isInterState ? 'INTER' : 'INTRA',
        pos: String(bill.placeOfSupply || ''),
        typ: 'OE',
        txval: taxableValue,
        rt: Number(bill.rate || 0),
        iamt: components.igst,
        camt: components.cgst,
        samt: components.sgst,
        csamt: 0
      }],
      invoice: {
        invoiceNumber,
        date,
        seller: { gstin: String(bill.sellerGSTIN || '') },
        buyer: {
          name: String(bill.customer || ''),
          gstin: String(bill.buyerGSTIN || ''),
          address: String(bill.buyerAddress || ''),
          placeOfSupply: String(bill.placeOfSupply || '')
        },
        items: [{
          description: String(bill.item || ''),
          hsnSac: String(bill.hsn || ''),
          taxableValue,
          rate: Number(bill.rate || 0),
          cgst: components.cgst,
          sgst: components.sgst,
          igst: components.igst
        }],
        taxableValue,
        cgst: components.cgst,
        sgst: components.sgst,
        igst: components.igst,
        total
      }
    };
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invoiceNumber.replace(/[^a-z0-9_-]/gi, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function renderHistory(modal) {
    const container = modal.querySelector('[data-gst-history]');
    if (!container) return;
    container.innerHTML = getBills().slice(0, 8).map(bill => `
      <div class="sm-gst-history-row">
        <span>${escapeHtml(bill.invoiceNumber || 'GST बिल')} · ${escapeHtml(bill.customer)} · ₹${Number(bill.total || 0).toFixed(2)}</span>
        <button type="button" data-export-bill="${escapeHtml(bill.id)}">JSON डाउनलोड</button>
      </div>`).join('');
  }
  function updateSummary(modal) {
    const current = summary();
    const target = modal.querySelector('[data-gst-summary]');
    if (target) target.textContent = `${current.count} बिल • कुल बिक्री ₹${current.total.toLocaleString('en-IN')}`;
    renderHistory(modal);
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
        <input class="sm-gst-field" name="sellerGSTIN" maxlength="15" placeholder="विक्रेता GSTIN (वैकल्पिक)">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <input class="sm-gst-field" name="customer" required placeholder="खरीदार का नाम">
          <input class="sm-gst-field" name="buyerGSTIN" maxlength="15" placeholder="खरीदार GSTIN (वैकल्पिक)">
        </div>
        <input class="sm-gst-field" name="buyerAddress" placeholder="खरीदार का पता">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <input class="sm-gst-field" name="sellerState" maxlength="2" placeholder="विक्रेता राज्य कोड">
          <input class="sm-gst-field" name="placeOfSupply" maxlength="2" placeholder="आपूर्ति राज्य कोड">
        </div>
        <input class="sm-gst-field" name="item" required placeholder="प्रोडक्ट / सेवा">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <input class="sm-gst-field" name="hsn" placeholder="HSN / SAC">
          <input class="sm-gst-field" name="date" type="date" required value="${new Date().toISOString().slice(0, 10)}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
          <input class="sm-gst-field" name="amount" required type="number" min="0.01" step="0.01" placeholder="कर से पहले राशि ₹">
          <select class="sm-gst-field" name="rate"><option value="0">GST 0%</option><option value="5">GST 5%</option><option value="12">GST 12%</option><option value="18" selected>GST 18%</option><option value="28">GST 28%</option></select>
        </div>
        <div class="sm-gst-actions"><button type="submit">बिल सेव करें</button><button type="button" data-export-active>GST JSON डाउनलोड करें</button></div>
      </form>
      <p data-gst-message aria-live="polite"></p>
      <h3 style="font-size:.9rem">सेव किए गए बिल</h3><div class="sm-gst-history" data-gst-history></div>
    </section>`;
    modal.classList.add('open');
    updateSummary(modal);
    modal.onclick = event => {
      if (event.target === modal || event.target.closest('[data-gst-close]')) modal.classList.remove('open');
      if (event.target.closest('[data-export-active]')) {
        const latest = getBills()[0];
        if (latest) exportBill(latest);
        else modal.querySelector('[data-gst-message]').textContent = 'पहले बिल सेव करें, फिर JSON डाउनलोड करें।';
      }
      const exportButton = event.target.closest('[data-export-bill]');
      if (exportButton) {
        const bill = getBills().find(item => String(item.id) === exportButton.dataset.exportBill);
        if (bill) exportBill(bill);
      }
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
      const sellerGSTIN = String(values.get('sellerGSTIN') || '').trim().toUpperCase();
      const buyerGSTIN = String(values.get('buyerGSTIN') || '').trim().toUpperCase();
      if ((sellerGSTIN && !/^[0-9A-Z]{15}$/.test(sellerGSTIN)) || (buyerGSTIN && !/^[0-9A-Z]{15}$/.test(buyerGSTIN))) {
        modal.querySelector('[data-gst-message]').textContent = 'GSTIN 15 अक्षर / अंक का होना चाहिए।';
        return;
      }
      const sellerState = String(values.get('sellerState') || '').trim();
      const placeOfSupply = String(values.get('placeOfSupply') || '').trim();
      const isInterState = !!(sellerState && placeOfSupply && sellerState !== placeOfSupply);
      const components = gstComponents(amount, rate, isInterState);
      const bill = {
        id: Date.now(),
        invoiceNumber: `SELF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-6)}`,
        sellerGSTIN,
        customer: String(values.get('customer') || '').trim(),
        buyerGSTIN,
        buyerAddress: String(values.get('buyerAddress') || '').trim(),
        placeOfSupply,
        item: String(values.get('item') || '').trim(),
        hsn: String(values.get('hsn') || '').trim(),
        amount,
        rate,
        cgst: components.cgst,
        sgst: components.sgst,
        igst: components.igst,
        isInterState,
        date: String(values.get('date') || ''),
        total: Math.round((amount + components.tax) * 100) / 100,
        createdAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(key(), JSON.stringify([bill, ...getBills()]));
      } catch (error) {
        console.error('Unable to save GST bill.', error);
        modal.querySelector('[data-gst-message]').textContent = 'बिल इस डिवाइस पर सेव नहीं हो सका।';
        return;
      }
      modal.querySelector('[data-gst-message]').textContent = `बिल सेव हुआ • GST ₹${components.tax.toFixed(2)} • कुल ₹${bill.total.toFixed(2)}`;
      form.reset();
      form.querySelector('[name="date"]').value = new Date().toISOString().slice(0, 10);
      updateSummary(modal);
      document.dispatchEvent(new CustomEvent('self-gst-updated'));
    };
  }
  window.SMGstBilling = { open, summary, exportBill };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['08-commerce-finance_gst-billing-engine'] = { active: true, init() {}, open };
})();
