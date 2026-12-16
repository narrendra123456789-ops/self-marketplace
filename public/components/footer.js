// Module 3: Footer Component (public/components/footer.js)
// Adds the 🎨 Admin Studio button at the bottom-left with PIN 'Self@2026'.
module.exports = {
  render: function() {
    return `
      <footer style="margin-top:20px;padding:12px;text-align:center;font-size:0.8rem;color:#64748b;border-top:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>© 2026 Self Marketplace — भारत का अपना स्वदेशी सुपर-मार्केट ऐप। सर्वाधिकार सुरक्षित।</div>
        <div style="display:flex;gap:10px;align-items:center;">
          <button id="smAdminStudioBtn" onclick="openAdminStudioPrompt()" style="background:#065f46;color:#fff;border:2px solid #6ee7b7;border-radius:999px;padding:6px 14px;font-weight:800;font-size:0.78rem;cursor:pointer;box-shadow:0 4px 12px rgba(6,95,70,0.25);">🎨 Admin Studio</button>
        </div>
      </footer>
      <script>
        function openAdminStudioPrompt() {
          const pin = prompt('Admin Studio PIN डालें:');
          if (pin === 'Self@2026') {
            alert('✅ Admin Studio सक्रिय! (PIN मान्य)');
            if (typeof openAdminStudioModal === 'function') openAdminStudioModal();
            else showView('seller-panel');
          } else if (pin !== null) {
            alert('❌ गलत PIN! (सही PIN: Self@2026)');
          }
        }
      </script>
    `;
  }
};
