# Deploy Guide: GoDaddy Domain -> DigitalOcean Droplet + SSL

## A) Create DigitalOcean Droplet
- Choose **Ubuntu 22.04 LTS**
- Add SSH key
- Enable Monitoring (optional)

## B) SSH into the server
```bash
ssh root@YOUR_DROPLET_IP
```

## C) Create a non-root user (recommended)
```bash
adduser web
usermod -aG sudo web
rsync --archive --chown=web:web ~/.ssh /home/web
```
Then login as web:
```bash
ssh web@YOUR_DROPLET_IP
```

## D) Firewall (UFW)
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

## E) Install Node.js + Nginx
```bash
sudo apt update
sudo apt install -y nginx
# Node 20 LTS (from Ubuntu repo may be older; simplest is to use NodeSource)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

## F) Upload/Clone project
Option 1 (recommended): Git
```bash
sudo apt install -y git
git clone YOUR_REPO_URL nasugbu-ldrrmo-online
cd nasugbu-ldrrmo-online
```

Option 2: SCP upload from your PC
```bash
# on your PC:
scp -r nasugbu-ldrrmo-online web@YOUR_DROPLET_IP:/home/web/
```

## G) Configure environment
```bash
cd ~/nasugbu-ldrrmo-online
cp .env.example .env
nano .env
```
Set:
- SESSION_SECRET
- OPENWEATHER_API_KEY
- NEWSAPI_KEY
- (optional) SENDGRID_API_KEY + SENDGRID_FROM_EMAIL

## H) Install dependencies + init DB
```bash
npm install
npm run db:init
```

## I) Run with PM2
```bash
sudo npm i -g pm2
pm2 start server.js --name nasugbu-ldrrmo
pm2 save
pm2 startup
# follow the printed command, run it once
```

## J) Nginx reverse proxy
Create config:
```bash
sudo nano /etc/nginx/sites-available/nasugbu-ldrrmo
```

Paste (replace yourdomain.com):
```nginx
server {
  listen 80;
  server_name yourdomain.com www.yourdomain.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Enable it:
```bash
sudo ln -s /etc/nginx/sites-available/nasugbu-ldrrmo /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## K) GoDaddy DNS (Domain -> Droplet)
In GoDaddy DNS Management:
- Add/Update **A record**
  - Name: @
  - Value: YOUR_DROPLET_IP
- Add/Update **A record** for `www`
  - Name: www
  - Value: YOUR_DROPLET_IP

Wait for DNS propagation (can take minutes to hours).

## L) SSL/TLS (Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Test auto-renew:
```bash
sudo certbot renew --dry-run
```

Done. Your site is now HTTPS.
