#!/usr/bin/env bash
# Terbitkan ke https://ayat-profetik.codelabs.id (Git Bash). Aman dijalankan berulang.
# Kelola ayat di lokal (npm run dev), lalu jalankan skrip ini untuk menerbitkannya.
set -euo pipefail
VPS="${VPS:-ubuntu@51.79.145.96}"
cd "$(dirname "$0")/.."

ssh "$VPS" 'sudo mkdir -p /var/www/ayat-profetik/{web,app} && sudo chown -R "$(id -un)" /var/www/ayat-profetik'
tar czf - index.html logo-codelabs-putih.png | ssh "$VPS" 'tar xzf - -C /var/www/ayat-profetik/web'
tar czf - server.js ayat.json package.json package-lock.json deploy | ssh "$VPS" 'tar xzf - -C /var/www/ayat-profetik/app'

ssh "$VPS" 'bash -s' <<'REMOTE'
set -euo pipefail
cd /var/www/ayat-profetik/app
npm ci --omit=dev --no-audit --no-fund
chmod -R a+rX /var/www/ayat-profetik
sudo cp deploy/ayat-profetik.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --quiet ayat-profetik
sudo systemctl restart ayat-profetik
for _ in $(seq 20); do curl -fsS -o /dev/null http://127.0.0.1:18755/api/ayat/random && break; sleep 0.5; done
curl -fsS -o /dev/null http://127.0.0.1:18755/api/ayat/random

# Ditulis sekali; certbot menambahkan blok HTTPS ke file yang sama.
CONF=/etc/nginx/sites-available/ayat-profetik.codelabs.id
if [ ! -f "$CONF" ]; then
  sudo cp deploy/nginx.conf "$CONF"
  sudo ln -s "$CONF" /etc/nginx/sites-enabled/ayat-profetik.codelabs.id
  sudo nginx -t
  sudo systemctl reload nginx
fi
if ! sudo test -d /etc/letsencrypt/live/ayat-profetik.codelabs.id; then
  sudo certbot --nginx --non-interactive --agree-tos --redirect -d ayat-profetik.codelabs.id
fi
REMOTE
echo "Selesai: https://ayat-profetik.codelabs.id"
