// language: JavaScript, file: lib/session.js, runtime: Node.js 20+ (Termux)
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

const s = { sock: null, payload: null, issuedAt: 0, connected: false, jid: null };

async function startSession(opts = {}) {
  const { authDir = './auth', onQr = () => {}, onOpen = () => {}, onClose = () => {} } = opts;
  if (s.sock) return s.sock;

  const { state: authState, saveCreds } = await useMultiFileAuthState(authDir);
  const sock = makeWASocket({
    auth: authState,
    printQRInTerminal: false,
    browser: ['ARCHON_X', 'Chrome', '120.0.0'],
    logger: pino({ level: 'silent' }),
    markOnlineOnConnect: false,
  });
  s.sock = sock;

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
      const code = lastDisconnect?.error?.output?.statusCode;
      s.sock = null;
      if (code !== DisconnectReason.loggedOut) {
        onClose('reconnecting');
        setTimeout(() => startSession(opts), 2000);
      } else {
        onClose('logged out — auth invalid');
      }
    }
  });

  return sock;
}

module.exports = { s, startSession };
