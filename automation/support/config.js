require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `[config] Missing required env var "${name}". Copy .env.example to .env and fill it in.`
    );
  }
  return value.trim();
}

function optional(name, fallback) {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : fallback;
}

const config = {
  frontendUrl: optional('FRONTEND_URL', 'http://localhost:5173'),
  backendUrl: optional('BACKEND_URL', 'http://localhost:3000'),
  bridgeUrl: optional('BRIDGE_URL', 'http://localhost:3001'),
  bridgePort: parseInt(optional('BRIDGE_PORT', '3001'), 10),
  get serverPhone() { return required('SERVER_WA_PHONE'); },
  get candidatePhone() { return required('CANDIDATE_PHONE'); },
};

module.exports = config;
