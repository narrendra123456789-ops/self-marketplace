function openInstantWebsite() {
  const raw = document.getElementById('instantShopSlug').value.trim() || 'My-Self-Store';
  const slug = raw.replace(/\s+/g, '-');
  window.open('/shop/' + encodeURIComponent(slug), '_blank');
}
