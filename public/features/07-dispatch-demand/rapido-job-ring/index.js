(function() {
  function open() {
    const demandCard = document.getElementById('sm-demand-card');
    const category = document.querySelector('#sm-demand-card [name="category"]');
    const description = document.querySelector('#sm-demand-card [name="description"]');
    if (!demandCard || !category || !description) {
      if (typeof window.toast === 'function') window.toast('मांग फ़ॉर्म अभी उपलब्ध नहीं है।');
      return false;
    }
    category.value = 'राइडर / डिलीवरी';
    demandCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    description.focus();
    return true;
  }
  window.SMRapidoDispatch = { open };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['07-dispatch-demand_rapido-job-ring'] = { active: true, init() {}, open };
})();
