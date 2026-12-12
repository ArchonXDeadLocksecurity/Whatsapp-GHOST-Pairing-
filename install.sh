#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "[*] pkg update"
pkg update -y && pkg upgrade -y
echo "[*] installing nodejs-lts git"
pkg install nodejs-lts git -y
echo "[*] installing termux-api (optional — clipboard auto-copy)"
pkg install termux-api -y || echo "[!] termux-api skipped"
echo "[*] npm install"
npm install
echo "[+] done — run: node index.js"
