# again

Adaptive reminder and anti-procrastination assistant inside Telegram.

---

## Stack

| Layer    | Tech                                     |
|----------|------------------------------------------|
| Frontend | React + Vite + Tailwind + Framer Motion  |
| Backend  | Node.js + Express + Prisma + PostgreSQL  |
| Bot      | node-telegram-bot-api                    |
| Frontend host | Vercel                              |
| Backend host  | Railway                             |

---

## Project structure

```
again/
├── frontend/          # React Mini App
│   ├── src/
│   │   ├── components/
│   │   │   ├── Nav.jsx
│   │   │   ├── Splash.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── ProgressRing.jsx
│   │   ├── screens/
│   │   │   ├── Home.jsx
│   │   │   ├── AddReminder.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Settings.jsx
│   │   ├── hooks/
│   │   │   └── useTelegram.js
│   │   ├── store/
│   │   │   └── useStore.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── package.json
│
└── backend/           # Express API + Telegram bot
    ├── routes/
    │   ├── users.js
    │   ├── reminders.js
    │   └── analytics.js
    ├── services/
    │   ├── botHandlers.js
    │   └── scheduler.js
    ├── prisma/
    │   └── schema.prisma
    ├── index.js
    ├── railway.toml
    └── package.json
```

---

## 1. Telegram Bot Setup

1. Open [@BotFather](https://t.me/BotFather) in Telegram
2. `/newbot` → name it "Again" → username e.g. `again_remind_bot`
3. Copy the **BOT_TOKEN**
4. Set the Mini App:
   - `/newapp` → select your bot → set the web app URL to your Vercel URL
   - Or: `/setmenubutton` → select bot → set URL
5. In BotFather: `/setcommands` → paste:
   ```
   start - Start Again
   ```

---

## 2. Database Setup (Railway PostgreSQL)

1. Go to [railway.app](https://railway.app) → New Project → Add PostgreSQL
2. Copy the `DATABASE_URL` from the PostgreSQL service variables

---

## 3. Backend (Railway)

### Local dev

```bash
cd backend
cp .env.example .env
# Fill in: BOT_TOKEN, DATABASE_URL, FRONTEND_URL
npm install
npm run db:generate
npm run db:push
npm run dev
```

### Deploy to Railway

1. Push your repo to GitHub
2. In Railway: New Project → Deploy from GitHub → select `again/backend`
3. Add environment variables:

```
DATABASE_URL      = postgresql://...  (from Railway PostgreSQL)
BOT_TOKEN         = your_bot_token
FRONTEND_URL      = https://your-app.vercel.app
WEBHOOK_URL       = https://your-backend.up.railway.app
PORT              = 3000
```

4. After deploy, run migrations:
   - Railway shell: `npx prisma db push`

---

## 4. Frontend (Vercel)

### Local dev

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:3000
npm install
npm run dev
```

### Deploy to Vercel

1. Push to GitHub
2. In Vercel: New Project → import `again/frontend`
3. Add environment variable:
   ```
   VITE_API_URL = https://your-backend.up.railway.app
   ```
4. Deploy

---

## 5. Connect Mini App to Bot

After frontend is deployed:

1. Open BotFather → `/mybots` → select your bot
2. `Bot Settings` → `Menu Button` → set URL to `https://your-app.vercel.app`

Users can now open the Mini App directly inside Telegram.

---

## Reminder commands (via bot chat)

```
remind me Study Physics at 21:30
remind me Gym every monday 6pm
remind me Read in 30 minutes
remind me Meditation tomorrow 7am
```

---

## API Routes

| Method | Path                             | Description              |
|--------|----------------------------------|--------------------------|
| GET    | /api/users/:telegramId           | Get user + analytics     |
| POST   | /api/users                       | Upsert user              |
| PATCH  | /api/users/:telegramId/timezone  | Update timezone          |
| GET    | /api/reminders/:telegramId       | Today's reminders        |
| GET    | /api/reminders/:telegramId/all   | All reminders (paginated)|
| POST   | /api/reminders                   | Create reminder          |
| PATCH  | /api/reminders/:id               | Update reminder status   |
| DELETE | /api/reminders/:id               | Delete reminder          |
| GET    | /api/analytics/:telegramId       | Get analytics            |

---

## Follow-up logic

| Time after reminder | Message                                      |
|---------------------|----------------------------------------------|
| 10 min (ignored)    | "Still planning to do this?"                 |
| 20 min (ignored)    | "Want to do only 10 minutes instead?"        |
| 30 min (ignored)    | "You've postponed this a few times now."     |

---

## Environment variables summary

### Backend `.env`
```
DATABASE_URL=postgresql://user:pass@host:5432/again
BOT_TOKEN=your_telegram_bot_token
FRONTEND_URL=https://your-app.vercel.app
WEBHOOK_URL=https://your-backend.up.railway.app
PORT=3000
```

### Frontend `.env`
```
VITE_API_URL=https://your-backend.up.railway.app
```
