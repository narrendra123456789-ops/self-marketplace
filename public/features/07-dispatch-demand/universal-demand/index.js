(function() {
  function submit({ category, description }) {
    const detail = String(description || '').trim();
    if (!category || !detail) {
      if (typeof window.toast === 'function') window.toast('सेवा और ज़रूरत का विवरण भरें।');
      return false;
    }
    const key = 'self_universal_demands';
    let demands = [];
    try {
      demands = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(demands)) demands = [];
    } catch (error) {
      console.error('Unable to read saved service requests.', error);
      if (typeof window.toast === 'function') window.toast('पुराने अनुरोध पढ़े नहीं जा सके।');
      return false;
    }
    demands.unshift({
      id: Date.now(),
      user: localStorage.getItem('self_user_name') || '',
      role: localStorage.getItem('self_active_role') || '',
      category,
      description: detail,
      status: 'स्थानीय अनुरोध',
      createdAt: new Date().toISOString()
    });
    try {
      localStorage.setItem(key, JSON.stringify(demands));
    } catch (error) {
      console.error('Unable to save service request.', error);
      if (typeof window.toast === 'function') window.toast('मांग इस डिवाइस पर सेव नहीं हो सकी।');
      return false;
    }
    if (typeof window.toast === 'function') window.toast('मांग इस डिवाइस पर दर्ज हुई; इसे अभी किसी सेवा प्रदाता को नहीं भेजा गया।');
    return true;
  }
  window.SMUniversalDemand = { submit };
  window.SM_MOD = window.SM_MOD || {};
  window.SM_MOD['07-dispatch-demand_universal-demand'] = { active: true, init() {}, submit };
})();
