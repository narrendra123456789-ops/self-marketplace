const express = require('express');
const path = require('path');
const brand = require('./config/brand-settings');
const professions = require('./blueprints/01-all-professions');
const { isRoleAllowed } = require('./config/banned-illegal-roles');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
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

const fs = require('fs');
const path = require('path');
const SITE_CFG_FILE = path.join(__dirname, 'config', 'live-site-config.json');
if (!fs.existsSync(path.join(__dirname, 'config'))) fs.mkdirSync(path.join(__dirname, 'config'), { recursive: true });

app.get('/api/site-config', (req, res) => {
  try {
    if (fs.existsSync(SITE_CFG_FILE)) return res.json(JSON.parse(fs.readFileSync(SITE_CFG_FILE, 'utf8')));
  } catch (e) {}
  res.json({});
});

app.post('/api/site-config', express.json({ limit: '10mb' }), (req, res) => {
  const pin = req.headers['x-admin-pin'];
  if (pin !== 'Self@2026') return res.status(403).json({ ok: false, msg: 'गलत एडमिन पिन!' });
  try {
    fs.writeFileSync(SITE_CFG_FILE, JSON.stringify(req.body || {}, null, 2), 'utf8');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, msg: e.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Self Marketplace] Running on port ${PORT}`);
});
