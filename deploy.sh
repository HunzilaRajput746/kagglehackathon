#!/usr/bin/env bash
# PawSponsor deploy: pawsponsor.devhunzila.site (static site, Nginx)
# Run on the server:  bash deploy.sh
set -euo pipefail
DOMAIN="pawsponsor.devhunzila.site"
REPO="https://github.com/HunzilaRajput746/kagglehackathon.git"
DIR="/var/www/pawsponsor"

if [ -d "$DIR/.git" ]; then
  sudo git -C "$DIR" pull --ff-only
else
  sudo mkdir -p /var/www
  sudo git clone "$REPO" "$DIR"
fi

sudo tee /etc/nginx/sites-available/pawsponsor > /dev/null <<NGINX
server {
    listen 80;
    server_name $DOMAIN;
    root $DIR;
    index index.html;
    location / { try_files \$uri \$uri/ =404; }
    location ~* \.(css|js|json|png|jpg|svg|ico)$ { expires 7d; add_header Cache-Control "public"; }
}
NGINX
sudo ln -sf /etc/nginx/sites-available/pawsponsor /etc/nginx/sites-enabled/pawsponsor
sudo nginx -t && sudo systemctl reload nginx
echo "HTTP live: http://$DOMAIN"
echo "For HTTPS (after DNS A record points here): sudo certbot --nginx -d $DOMAIN"
