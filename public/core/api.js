window.SelfApi = window.SelfApi || {};
window.SelfApi.request = (path, options) => fetch(path, options);
window.SelfApi.get = (path, options = {}) => window.SelfApi.request(path, { ...options, method: 'GET' });
window.SelfApi.post = (path, body, options = {}) => window.SelfApi.request(path, {
  ...options,
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  body: JSON.stringify(body)
});
