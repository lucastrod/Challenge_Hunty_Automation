const { When } = require('@cucumber/cucumber');
const config = require('../support/config');

async function sendAsCandidate(text) {
  const to = config.serverPhone;
  console.log(`[WA] Sending "${text}" -> ${to}`);
  const res = await fetch(`${config.bridgeUrl}/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, text }),
  });
  if (!res.ok) {
    let detail = '';
    try { detail = JSON.stringify(await res.json()); } catch {}
    throw new Error(`Bridge ${config.bridgeUrl}/send returned ${res.status}: ${detail}`);
  }
}

When('the candidate receives a WhatsApp message and replies {string}', { timeout: 60000 }, async function (replyText) {
  await this.page.waitForTimeout(5000);
  await sendAsCandidate(replyText);
  await this.page.waitForTimeout(3000);
});

When('the candidate receives a WhatsApp message asking for experience and replies {string}', { timeout: 60000 }, async function (replyText) {
  await this.page.waitForTimeout(5000);
  await sendAsCandidate(replyText);
  await this.page.waitForTimeout(3000);
});
