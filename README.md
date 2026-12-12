# ARCHON_X QR Pairing — v1

Termux CLI tool. Captures the WhatsApp device-linking QR payload, wraps it into a
`wa.me` deep link, prints it to the terminal, and copies it to clipboard.

No web server. No tunnel. Link is shared manually.

## Install (Termux)

    pkg install git -y
    git clone https://github.com/<you>/archonx-qrpair.git
    cd archonx-qrpair
    bash install.sh
    node index.js

## Use

1. `[1]` — session starts, link prints automatically on every QR refresh.
2. Copy the printed link, send to target immediately.
3. Target taps link → WhatsApp opens → confirms prompt.
4. CLI prints `[+] CONNECTED as ...` — session saved in `./auth`.

## Warnings

- Link expires ~60s after print. Share immediately.
- `auth/` holds live session creds. Back up encrypted. Never commit.

## v2 (planned)
- Automatic link rotation / shortener
