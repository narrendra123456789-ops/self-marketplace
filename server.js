/**
 * Self Marketplace - Core Server (Hostinger India Mumbai VPS Ready)
 * Architecture: Local-First, Pure Discovery & Direct Peer-to-Peer Intermediary Bridge
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);

// Security & Performance Middleware
app.use(
  helmet({
    contentSecurityPolicy: false // Allows local inline modules & user-supplied Gemini API calls
  })
);
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Serve Modular Frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

// 1. Health & Hostinger Mumbai Region Status Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    region: process.env.SERVER_REGION || 'IN-MUMBAI',
    mode: 'PURE_INTERMEDIARY_BRIDGE',
    timestamp: new Date().toISOString()
  });
});

// 2. IT Act Section 79 Safe-Harbor & Pure Connector Policy Endpoint
app.get('/api/system/intermediary-policy', (req, res) => {
  res.json({
    legalRole: 'Pure Digital Discovery & Connection Bridge (Intermediary under IT Act Sec 79)',
    commercialEscrow: false,
    platformCommission: 0,
    platformGstOnUserDeals: false,
    noticeHi:
      'यह प्लेटफ़ॉर्म केवल उपयोगकर्ताओं, विक्रेताओं और सेवा प्रदाताओं को आपस में मिलाने का डिजिटल माध्यम है। किसी भी प्रकार का लेन-देन, मूल्य या भुगतान दोनों पक्षों की आपसी सहमति पर आधारित है।',
    noticeEn:
      'This platform acts strictly as a digital discovery bridge to connect users, sellers, and service providers. All transactions and payments occur directly between parties.'
  });
});

// 3. Real-Time WebSocket Engine (Live Call Bell, Demand Board & SOS Alerts)
const wss = new WebSocket.Server({ server, path: '/ws' });
const connectedPeers = new Map();

wss.on('connection', (ws) => {
  let currentPeerId = null;

  ws.on('message', (rawMessage) => {
    try {
      const data = JSON.parse(rawMessage.toString());

      if (data.type === 'REGISTER_PEER' && data.peerId) {
        currentPeerId = data.peerId;
        connectedPeers.set(currentPeerId, {
          ws,
          role: data.role || 'citizen',
          lat: data.lat || null,
          lng: data.lng || null,
          updatedAt: Date.now()
        });
        ws.send(JSON.stringify({ type: 'REGISTERED', peerId: currentPeerId }));
      }

      if (data.type === 'DIRECT_RING' && data.targetPeerId) {
        const target = connectedPeers.get(data.targetPeerId);
        if (target && target.ws.readyState === WebSocket.OPEN) {
          target.ws.send(
            JSON.stringify({
              type: 'INCOMING_RING',
              fromPeerId: currentPeerId,
              fromName: data.fromName || 'User',
              category: data.category || 'general',
              distanceKm: data.distanceKm || null,
              timestamp: Date.now()
            })
          );
        }
      }
    } catch (err) {
      // Ignore malformed packets gracefully
    }
  });

  ws.on('close', () => {
    if (currentPeerId) {
      connectedPeers.delete(currentPeerId);
    }
  });
});

// Fallback to main SPA entry
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || (process.env.PORT || 3000);
server.listen(PORT, () => {
  console.log(`[Self Marketplace] Running on port ${PORT} (${process.env.SERVER_REGION || 'IN-MUMBAI'})`);
});