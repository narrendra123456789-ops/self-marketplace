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

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Self Marketplace] Running on port ${PORT}`);
});
