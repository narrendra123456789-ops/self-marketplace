const express = require('express');
const path = require('path');
const crypto = require('crypto');
const brand = require('./config/brand-settings');
const professions = require('./blueprints/01-all-professions');
const { isRoleAllowed } = require('./config/banned-illegal-roles');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const LOCATION_TTL_MS = 5 * 60 * 1000;
const MAX_ACTIVE_LOCATIONS = 2000;
const activeLocations = new Map();

const providerRoleKeywords = [
  { pattern: /राइडर|डिलीवरी|डिलिवरी|rider|delivery|driver/i, terms: ['राइडर', 'डिलीवरी', 'डिलिवरी', 'rider', 'delivery', 'driver'] },
  { pattern: /डॉक्टर|एम्बुलेंस|doctor|ambulance|medical/i, terms: ['डॉक्टर', 'एम्बुलेंस', 'doctor', 'ambulance', 'medical'] },
  { pattern: /मैकेनिक|मिस्त्री|mechanic|plumber|electrician|इलेक्ट्रीशियन|प्लंबर/i, terms: ['मैकेनिक', 'मिस्त्री', 'mechanic', 'plumber', 'electrician', 'इलेक्ट्रीशियन', 'प्लंबर'] },
  { pattern: /पंडित|पूजा|pandit|priest/i, terms: ['पंडित', 'पूजा', 'pandit', 'priest'] }
];

function pruneLocations(now = Date.now()) {
  for (const [userId, location] of activeLocations) {
    if (now - location.timestamp > LOCATION_TTL_MS) activeLocations.delete(userId);
  }
}

const locationCleanupTimer = setInterval(pruneLocations, 60 * 1000);
if (typeof locationCleanupTimer.unref === 'function') locationCleanupTimer.unref();

function validCoordinate(value, min, max) {
  const coordinate = Number(value);
  return Number.isFinite(coordinate) && coordinate >= min && coordinate <= max ? coordinate : null;
}

function validShareToken(storedToken, suppliedToken) {
  if (typeof storedToken !== 'string' || typeof suppliedToken !== 'string') return false;
  const stored = Buffer.from(storedToken);
  const supplied = Buffer.from(suppliedToken);
  return stored.length === supplied.length && crypto.timingSafeEqual(stored, supplied);
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const radians = degrees => degrees * Math.PI / 180;
  const dLat = radians(lat2 - lat1);
  const dLng = radians(lng2 - lng1);
  const rawA = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2;
  const a = Math.min(1, Math.max(0, rawA));
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function roleMatches(providerRole, requestedRole) {
  const filter = String(requestedRole || '').trim();
  if (!filter || /^all|सभी|कोई भी$/i.test(filter)) return true;
  const role = String(providerRole || '');
  const group = providerRoleKeywords.find(item => item.pattern.test(filter));
  if (group) return group.terms.some(term => role.toLowerCase().includes(term.toLowerCase()));
  return role.toLowerCase().includes(filter.toLowerCase()) || filter.toLowerCase().includes(role.toLowerCase());
}

function getNearbyUsers(lat, lng, radiusKm, role, excludeUserId) {
  pruneLocations();
  return Array.from(activeLocations.values())
    .filter(user => user.userId !== excludeUserId && roleMatches(user.role, role))
    .map(user => ({
      name: user.name,
      role: user.role,
      distanceKm: haversineKm(lat, lng, user.lat, user.lng),
      lastSeen: user.timestamp
    }))
    .filter(user => user.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .map(user => ({ ...user, distanceKm: Math.round(user.distanceKm * 100) / 100 }));
}

function matchProvidersForQuery(providers, query, requestedRole) {
  const filter = String(requestedRole || '').trim();
  if (filter && !/^all|सभी|कोई भी$/i.test(filter)) {
    const group = providerRoleKeywords.find(item => item.pattern.test(filter));
    if (group) return providers.filter(provider => group.terms.some(term => provider.role.toLowerCase().includes(term.toLowerCase())));
    return providers.filter(provider => roleMatches(provider.role, filter));
  }
  const matchingGroups = providerRoleKeywords.filter(group => group.pattern.test(query));
  if (!matchingGroups.length) return providers;
  return providers.filter(provider => matchingGroups.some(group =>
    group.terms.some(term => provider.role.toLowerCase().includes(term.toLowerCase()))
  ));
}

function localAssistantAnswer(query, providers, hasLocation, radiusKm) {
  if (!hasLocation) return 'पास की सेवाएँ खोजने के लिए पहले लाइव लोकेशन चालू करें। आप अपनी ज़रूरत लिखकर भी पूछ सकते हैं।';
  if (!providers.length) return `आपके चुने हुए क्षेत्र में ${radiusKm} km के भीतर कोई सक्रिय मिलान नहीं मिला। थोड़ी देर बाद फिर कोशिश करें या खोज का दायरा बदलें।`;
  const matches = providers.slice(0, 5).map(provider =>
    `${provider.name} (${provider.role}) — ${provider.distanceKm} km`
  );
  return `आपकी ज़रूरत "${query}" के लिए ${radiusKm} km के भीतर ये सक्रिय मिलान मिले: ${matches.join('; ')}।`;
}

async function askGemini(query, providers, radiusKm) {
  const nearbyContext = providers.slice(0, 10).map(provider => ({
    name: provider.name,
    role: provider.role,
    distanceKm: provider.distanceKm
  }));
  const prompt = [
    'आप Self Marketplace के संक्षिप्त, मददगार हिंदी/अंग्रेज़ी voice assistant हैं।',
    'यूज़र की भाषा में 1-3 वाक्यों में उत्तर दें।',
    'पास के विकल्प केवल दिए गए संदर्भ से बताएं; कोई उपलब्धता या सत्यापन गढ़ें नहीं।',
    `यूज़र की ज़रूरत: ${query}`,
    `${radiusKm} km के भीतर सक्रिय विकल्प: ${JSON.stringify(nearbyContext)}`
  ].join('\n');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: controller.signal
      }
    );
    if (!response.ok) throw new Error(`Gemini request failed (${response.status}).`);
    const data = await response.json();
    const answer = data.candidates && data.candidates[0]
      && data.candidates[0].content && data.candidates[0].content.parts
      && data.candidates[0].content.parts.map(part => part.text || '').join('').trim();
    if (!answer) throw new Error('Gemini returned no answer.');
    return answer;
  } finally {
    clearTimeout(timeout);
  }
}

app.use(express.json({ limit: '16mb' }));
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

function parseImageDataUrl(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return null;
  const data = Buffer.from(match[2], 'base64');
  if (!data.length || data.length > 10 * 1024 * 1024) return null;
  return { mimeType: match[1], data };
}

function localProductDescription(product, language) {
  const details = [];
  if (product.category) details.push(language === 'hi' ? `श्रेणी: ${product.category}` : `Category: ${product.category}`);
  if (product.price) details.push(language === 'hi' ? `कीमत ₹${product.price}` : `Price ₹${product.price}`);
  if (product.color) details.push(language === 'hi' ? `रंग: ${product.color}` : `Color: ${product.color}`);
  if (product.size && product.size !== product.color) details.push(language === 'hi' ? `साइज़: ${product.size}` : `Size: ${product.size}`);
  if (language === 'hi') {
    return `${product.title} ${product.category ? `(${product.category})` : ''} आपकी रोज़मर्रा की ज़रूरतों के लिए एक उपयुक्त विकल्प है।${details.length ? ` ${details.join(' • ')}।` : ''} ऑर्डर करने से पहले उत्पाद की जानकारी और उपलब्धता जाँचें।`;
  }
  return `${product.title}${product.category ? ` (${product.category})` : ''} is a practical option for your everyday needs.${details.length ? ` ${details.join(' • ')}.` : ''} Please review the product details and availability before ordering.`;
}

async function geminiProductDescription(product, language) {
  const prompt = [
    `Write a concise, accurate product description in ${language === 'hi' ? 'Hindi' : 'English'}.`,
    'Use only the supplied facts. Do not invent materials, certifications, benefits, guarantees, or claims.',
    `Title: ${product.title}`,
    `Category: ${product.category || 'Not specified'}`,
    `Price: ${product.price || 'Not specified'}`,
    `Color: ${product.color || 'Not specified'}`,
    `Size: ${product.size || 'Not specified'}`,
    `Platform: ${product.platform || 'Self Marketplace'}`
  ].join('\n');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: controller.signal
      }
    );
    if (!response.ok) throw new Error(`Gemini request failed (${response.status}).`);
    const data = await response.json();
    const description = data.candidates && data.candidates[0]
      && data.candidates[0].content && data.candidates[0].content.parts
      && data.candidates[0].content.parts.map(part => part.text || '').join('').trim();
    if (!description) throw new Error('Gemini returned no product description.');
    return description.slice(0, 1200);
  } finally {
    clearTimeout(timeout);
  }
}

app.post('/api/ai/product-description', async (req, res) => {
  const body = req.body || {};
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : '';
  if (!title) return res.status(400).json({ ok: false, error: 'प्रोडक्ट का नाम ज़रूरी है।' });
  const price = body.price === undefined || body.price === '' ? '' : Number(body.price);
  if (price !== '' && (!Number.isFinite(price) || price < 0)) {
    return res.status(400).json({ ok: false, error: 'प्रोडक्ट की कीमत सही नहीं है।' });
  }
  const product = {
    title,
    category: typeof body.category === 'string' ? body.category.trim().slice(0, 100) : '',
    price,
    color: typeof body.color === 'string' ? body.color.trim().slice(0, 80) : '',
    size: typeof body.size === 'string' ? body.size.trim().slice(0, 80) : '',
    platform: typeof body.platform === 'string' ? body.platform.trim().slice(0, 80) : ''
  };
  const language = typeof body.language === 'string' && /^en(?:glish)?$/i.test(body.language.trim()) ? 'en' : 'hi';
  if (process.env.GEMINI_API_KEY) {
    try {
      const description = await geminiProductDescription(product, language);
      return res.json({ ok: true, mode: 'gemini', description });
    } catch (error) {
      console.error('Gemini product description failed; using local template.', error.name);
    }
  }
  res.json({ ok: true, mode: 'local', description: localProductDescription(product, language) });
});

app.post('/api/ai/generate-video', async (req, res) => {
  const body = req.body || {};
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : '';
  const images = Array.isArray(body.images) ? body.images.slice(0, 5) : [];
  if (!title || images.length < 4) {
    return res.status(400).json({ ok: false, error: 'वीडियो के लिए product नाम और 4–5 images ज़रूरी हैं।' });
  }
  if (images.some(image => !parseImageDataUrl(image))) {
    return res.status(400).json({ ok: false, error: 'वीडियो image में PNG, JPEG या WebP फ़ाइल दें।' });
  }
  const endpoint = process.env.AI_VIDEO_API_URL;
  const apiKey = process.env.AI_VIDEO_API_KEY || process.env.GEMINI_API_KEY;
  if (!endpoint || !apiKey) {
    return res.status(503).json({
      ok: false,
      fallback: true,
      error: 'Video API कॉन्फ़िगर नहीं है; स्थानीय 360° reel तैयार करें।'
    });
  }
  let url;
  try {
    url = new URL(endpoint);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported video API protocol.');
  } catch (error) {
    console.error('AI video endpoint configuration is invalid.');
    return res.status(500).json({ ok: false, error: 'AI_VIDEO_API_URL सही नहीं है।' });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ title, images }),
      signal: controller.signal
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('AI video provider returned an error.', response.status, detail.slice(0, 300));
      return res.status(502).json({ ok: false, error: `AI video provider request failed (${response.status}).` });
    }
    res.setHeader('Content-Type', response.headers.get('content-type') || 'video/webm');
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('AI video provider request failed.', error.name);
    res.status(502).json({ ok: false, error: 'AI video provider उपलब्ध नहीं है।' });
  } finally {
    clearTimeout(timeout);
  }
});

app.post('/api/media/remove-bg', async (req, res) => {
  const image = parseImageDataUrl(req.body && req.body.image);
  if (!image) return res.status(400).json({ ok: false, error: 'सही PNG, JPEG या WebP image ज़रूरी है (अधिकतम 10 MB)।' });
  const apiKey = process.env.REMOVE_BG_API_KEY;
  if (!apiKey) return res.status(503).json({ ok: false, error: 'REMOVE_BG_API_KEY कॉन्फ़िगर नहीं है। स्थानीय Canvas विकल्प इस्तेमाल करें।' });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const form = new FormData();
    form.append('image_file', new Blob([image.data], { type: image.mimeType }), 'upload');
    form.append('size', 'auto');
    const response = await fetch(process.env.REMOVE_BG_API_URL || 'https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey },
      body: form,
      signal: controller.signal
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Background-removal provider returned an error.', response.status, detail.slice(0, 500));
      return res.status(502).json({ ok: false, error: `Background-removal provider request failed (${response.status}).` });
    }
    const contentType = response.headers.get('content-type') || 'image/png';
    res.setHeader('Content-Type', contentType);
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('Background-removal provider request failed.', error.name);
    res.status(502).json({ ok: false, error: 'Background-removal provider उपलब्ध नहीं है।' });
  } finally {
    clearTimeout(timeout);
  }
});

app.post('/api/ai/tryon', async (req, res) => {
  const body = req.body || {};
  const person = parseImageDataUrl(body.person);
  const garment = body.garment ? parseImageDataUrl(body.garment) : null;
  const preview = body.preview ? parseImageDataUrl(body.preview) : null;
  if (!person || (body.garment && !garment) || (body.preview && !preview)) {
    return res.status(400).json({ ok: false, error: 'Try-on के लिए सही PNG, JPEG या WebP image ज़रूरी है (अधिकतम 10 MB प्रति image)।' });
  }
  const endpoint = process.env.AI_TRYON_API_URL;
  const apiKey = process.env.AI_TRYON_API_KEY;
  if (!endpoint || !apiKey) {
    return res.status(503).json({ ok: false, error: 'AI_TRYON_API_URL और AI_TRYON_API_KEY कॉन्फ़िगर नहीं हैं। स्थानीय preview इस्तेमाल करें।' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        person: body.person,
        garment: body.garment || null,
        preview: body.preview || null,
        garmentName: String(body.garmentName || '').slice(0, 120)
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('AI try-on provider returned an error.', response.status, detail.slice(0, 500));
      return res.status(502).json({ ok: false, error: `AI try-on provider request failed (${response.status}).` });
    }
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('AI try-on provider request failed.', error.name);
    res.status(502).json({ ok: false, error: 'AI try-on provider उपलब्ध नहीं है।' });
  } finally {
    clearTimeout(timeout);
  }
});

app.post('/api/validate-role', (req, res) => {
  res.json(isRoleAllowed(req.body.role));
});

app.post('/api/location/update', (req, res) => {
  pruneLocations();
  const body = req.body || {};
  const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
  const lat = validCoordinate(body.lat, -90, 90);
  const lng = validCoordinate(body.lng, -180, 180);
  if (!userId || userId.length > 128 || lat === null || lng === null) {
    return res.status(400).json({ ok: false, error: 'यूज़र आईडी और सही लोकेशन ज़रूरी है।' });
  }
  const existing = activeLocations.get(userId);
  if (existing && !validShareToken(existing.shareToken, body.shareToken)) {
    return res.status(403).json({ ok: false, error: 'लाइव लोकेशन सत्र समाप्त हुआ; इसे दोबारा चालू करें।' });
  }
  if (!existing && activeLocations.size >= MAX_ACTIVE_LOCATIONS) {
    return res.status(503).json({ ok: false, error: 'अभी लाइव लोकेशन सेवा व्यस्त है।' });
  }
  const shareToken = existing ? existing.shareToken : crypto.randomBytes(32).toString('hex');
  activeLocations.set(userId, {
    userId,
    shareToken,
    name: String(body.name || 'यूज़र').trim().slice(0, 80) || 'यूज़र',
    role: String(body.role || 'यूज़र').trim().slice(0, 80) || 'यूज़र',
    lat,
    lng,
    timestamp: Date.now()
  });
  res.json({ ok: true, shareToken, expiresInSeconds: Math.floor(LOCATION_TTL_MS / 1000) });
});

app.post('/api/location/stop', (req, res) => {
  const body = req.body || {};
  const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
  if (!userId || userId.length > 128) return res.status(400).json({ ok: false, error: 'सही यूज़र आईडी ज़रूरी है।' });
  const existing = activeLocations.get(userId);
  if (existing && !validShareToken(existing.shareToken, body.shareToken)) {
    return res.status(403).json({ ok: false, error: 'लोकेशन साझा करने का सत्र मान्य नहीं है।' });
  }
  res.json({ ok: true, removed: activeLocations.delete(userId) });
});

app.get('/api/location/nearby', (req, res) => {
  pruneLocations();
  const lat = validCoordinate(req.query.lat, -90, 90);
  const lng = validCoordinate(req.query.lng, -180, 180);
  const radiusKm = req.query.radiusKm === undefined ? 4 : Number(req.query.radiusKm);
  const role = typeof req.query.role === 'string' ? req.query.role.slice(0, 80) : '';
  const excludeUserId = typeof req.query.excludeUserId === 'string' ? req.query.excludeUserId.slice(0, 128) : '';
  if (lat === null || lng === null || !Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 20) {
    return res.status(400).json({ ok: false, error: 'सही अक्षांश, देशांतर और 0.1–20 km दायरा दें।' });
  }
  const requesterId = typeof req.query.requesterId === 'string' ? req.query.requesterId.slice(0, 128) : '';
  const requester = activeLocations.get(requesterId);
  if (!requester || !validShareToken(requester.shareToken, req.get('x-live-share-token'))) {
    return res.status(403).json({ ok: false, error: 'पास के लोगों को देखने के लिए लाइव लोकेशन चालू करें।' });
  }
  res.json({
    ok: true,
    radiusKm,
    users: getNearbyUsers(requester.lat, requester.lng, radiusKm, role, excludeUserId || requesterId)
  });
});

app.post('/api/ai/voice-location', async (req, res) => {
  pruneLocations();
  const body = req.body || {};
  const query = typeof body.query === 'string' ? body.query.trim().slice(0, 500) : '';
  const hasLat = body.lat !== undefined && body.lat !== null && body.lat !== '';
  const hasLng = body.lng !== undefined && body.lng !== null && body.lng !== '';
  const lat = hasLat ? validCoordinate(body.lat, -90, 90) : null;
  const lng = hasLng ? validCoordinate(body.lng, -180, 180) : null;
  const role = typeof body.role === 'string' ? body.role.trim().slice(0, 80) : '';
  const radiusKm = body.radiusKm === undefined ? 4 : Number(body.radiusKm);
  if (!query) return res.status(400).json({ ok: false, error: 'अपनी ज़रूरत लिखें या बोलें।' });
  if (hasLat !== hasLng || (hasLat && (lat === null || lng === null))) {
    return res.status(400).json({ ok: false, error: 'लोकेशन निर्देशांक सही नहीं हैं।' });
  }
  if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 20) {
    return res.status(400).json({ ok: false, error: 'खोज का दायरा 0.1–20 km के बीच होना चाहिए।' });
  }
  let currentLocation = null;
  if (lat !== null && lng !== null) {
    const requesterId = typeof body.userId === 'string' ? body.userId.slice(0, 128) : '';
    const requester = activeLocations.get(requesterId);
    if (!requester || !validShareToken(requester.shareToken, body.shareToken)) {
      return res.status(403).json({ ok: false, error: 'AI लोकेशन खोजने के लिए लाइव लोकेशन चालू करें।' });
    }
    currentLocation = requester;
  }
  const hasLocation = !!currentLocation;
  const nearby = hasLocation
    ? getNearbyUsers(currentLocation.lat, currentLocation.lng, radiusKm, role, currentLocation.userId)
    : [];
  const providers = matchProvidersForQuery(nearby, query, role);
  if (process.env.GEMINI_API_KEY) {
    try {
      const answer = await askGemini(query, providers, radiusKm);
      return res.json({ ok: true, mode: 'gemini', answer, providers: providers.slice(0, 10) });
    } catch (error) {
      console.error('Gemini voice-location request failed; using local matching.', error.name);
    }
  }
  res.json({
    ok: true,
    mode: 'local',
    answer: localAssistantAnswer(query, providers, hasLocation, radiusKm),
    providers: providers.slice(0, 10)
  });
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
