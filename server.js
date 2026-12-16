const express = require('express');
const path = require('path');
const brand = require('./config/brand-settings');
const professions = require('./blueprints/01-all-professions');
const { isRoleAllowed } = require('./config/banned-illegal-roles');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

app.get('/shop/:slug', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'store.html'));
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, brand: brand.brandName, professionsCount: professions.length });
});

app.post('/api/validate-role', (req, res) => {
  res.json(isRoleAllowed(req.body.role));
});

app.get('/api/site-config', (req, res) => {
  try {
    const _fs = require('fs');
    const _path = require('path');
    const cfgFile = _path.join(__dirname, 'config', 'live-site-config.json');
    if (_fs.existsSync(cfgFile)) return res.json(JSON.parse(_fs.readFileSync(cfgFile, 'utf8')));
  } catch (e) {}
  res.json({});
});

app.post('/api/site-config', express.json({ limit: '10mb' }), (req, res) => {
  const pin = req.headers['x-admin-pin'];
  if (pin !== 'Self@2026') return res.status(403).json({ ok: false, msg: 'गलत एडमिन पिन!' });
  try {
    const _fs = require('fs');
    const _path = require('path');
    const cfgDir = _path.join(__dirname, 'config');
    if (!_fs.existsSync(cfgDir)) _fs.mkdirSync(cfgDir, { recursive: true });
    _fs.writeFileSync(_path.join(cfgDir, 'live-site-config.json'), JSON.stringify(req.body || {}, null, 2), 'utf8');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, msg: e.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Self Marketplace] Running on port ${PORT}`);
});
