// language: JavaScript, file: lib/session.js, runtime: Node.js 20+ (Termux)
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');

const s = { sock: null, payload: null, issuedAt: 0, connected: false, jid: null, starting: false };

async function startSession(opts = {}) {
  const { authDir = './auth', onQr = () => {}, onOpen = () => {}, onClose = () => {}, onLog = () => {} } = opts;
  if (s.sock || s.starting) return s.sock;
  s.starting = true;

  let version;
  try {
    const v = await fetchLatestBaileysVersion();
    version = v.version;
    onLog(`version ${version.join('.')}`);
  } catch {
    version = [2, 3000, 1033949906];
    onLog(`version fetch failed, pinned ${version.join('.')}`);
  }

  const { state: authState, saveCreds } = await useMultiFileAuthState(authDir);
  const sock = makeWASocket({
    auth: authState,
    version,
    printQRInTerminal: false,
    browser: ['ARCHON_X', 'Chrome', '120.0.0'],
    logger: pino({ level: 'silent' }),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    generateHighQualityLinkPreview: false,
    connectTimeoutMs: 60000,
    defaultQueryTimeoutMs: 60000,
  });
  s.sock = sock;
  s.starting = false;

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect, qr } = u;

    if (qr) {
      s.payload = qr;
      s.issuedAt = Date.now();
      onQr(qr);
    }

    if (connection === 'open') {
      s.connected = true;
      s.jid = sock.user?.id || null;
      onOpen(s.jid);
    }

    if (connection === 'close') {
      s.connected = false;
      const err = lastDisconnect?.error;
      const code = err?.output?.statusCode;
      const msg = err?.message || 'unknown';
      s.sock = null;
      onClose(`code=${code} msg=${msg}`);

      if (code === DisconnectReason.loggedOut) {
        onClose('logged out — auth invalid, delete ./auth and restart');
        return;
      }

      setTimeout(() => startSession(opts), 3000);
    }
  });

  return sock;
}

module.exports = { s, startSession };
