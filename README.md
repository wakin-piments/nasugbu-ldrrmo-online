# Nasugbu LDRRMO Online (School Project)

A simple web portal for **Nasugbu, Batangas** LDRRMO-style information + user transactions:
- Ambulance reservation request
- DRRM training enrollment
- Personnel teaching/briefing booking

Includes:
- Semantic HTML/CSS/JS (no frontend framework)
- Responsive layout
- Login/Registration
- User dashboard + transactions
- Admin panel (manage users, transactions, announcements)
- Evacuation Map (OpenStreetMap + Leaflet)
- 3 external APIs: Weather (OpenWeather), News (NewsAPI), optional Email notifications (SendGrid)

> NOTE: This is for a school web dev lab project. Do not treat it as a real emergency dispatch system.

## 1) Local Setup
### Requirements
- Node.js 18+ (or 20+)
- npm

### Install
```bash
cd nasugbu-ldrrmo-online
npm install
cp .env.example .env
```

### Initialize Database
```bash
npm run db:init
```

### Run
```bash
npm run dev
```

Open: http://localhost:3000

### Default Admin Account
After DB init:
- email: admin@nasugbu.local
- password: Admin123! (change immediately)

## 2) APIs
### OpenWeather
Create an account and get an API key.
Put it in `.env` as `OPENWEATHER_API_KEY`.

### NewsAPI
Create an account and get an API key.
Put it in `.env` as `NEWSAPI_KEY`.

### SendGrid (Optional)
If you want email confirmations, set:
- `SENDGRID_API_KEY`
- `SENDGRID_FROM_EMAIL`

If you don't set SendGrid, the app still runs.

## 3) Deploy to DigitalOcean (Ubuntu Droplet)
High-level steps:
1. Create a Droplet (Ubuntu 22.04 LTS), add your SSH key.
2. SSH in and install Node + Nginx.
3. Copy project to server (git clone or scp).
4. Run `npm install` and `npm run db:init`.
5. Use **PM2** to keep Node running.
6. Configure **Nginx reverse proxy** to `localhost:3000`.
7. Point your GoDaddy domain to the Droplet IP (A record).
8. Enable SSL (Let's Encrypt via certbot).

See `docs/deploy-digitalocean.md`.

