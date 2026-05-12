const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const path = require('path');
const express = require('express');
const config = require('./config');

const SESSION_DIR = path.resolve(__dirname, '../candidate-session');
let client = null;

async function startCandidateServer() {
  const app = express();
  app.use(express.json());

  client = new Client({
    authStrategy: new LocalAuth({ dataPath: SESSION_DIR }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', (qr) => {
    console.log('\n[Candidate WA] Scan this QR with the CANDIDATE WhatsApp account:\n');
    qrcode.generate(qr, { small: true });
  });

  client.on('ready', () => {
    console.log('[Candidate WA] Connected and ready ✓');
  });

  app.post('/send', async (req, res) => {
    const { to, text } = req.body || {};
    if (!to || !text) {
      return res.status(400).json({ error: '"to" and "text" are required' });
    }
    try {
      const chatId = `${String(to).replace(/\D/g, '')}@c.us`;
      await client.sendMessage(chatId, text);
      console.log(`[Candidate WA] Sent to ${to}: "${text}"`);
      res.json({ success: true });
    } catch (err) {
      console.error('[Candidate WA] Send failed:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  await client.initialize();
  app.listen(config.bridgePort, () => {
    console.log(`[Candidate WA] Bridge listening on http://localhost:${config.bridgePort}`);
  });
}

if (require.main === module) {
  startCandidateServer().catch((err) => {
    console.error('[Candidate WA] Fatal error:', err);
    process.exit(1);
  });
}

module.exports = { startCandidateServer };
