require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const TelegramBot = require('node-telegram-bot-api');
const cron = require('node-cron');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Bot setup — webhook in prod, polling in dev
const bot = process.env.WEBHOOK_URL
  ? new TelegramBot(process.env.BOT_TOKEN)
  : new TelegramBot(process.env.BOT_TOKEN, { polling: true });

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// Attach bot + prisma to app for routes
app.locals.bot = bot;
app.locals.prisma = prisma;

// Webhook endpoint
if (process.env.WEBHOOK_URL) {
  const webhookPath = `/webhook/${process.env.BOT_TOKEN}`;
  bot.setWebHook(`${process.env.WEBHOOK_URL}${webhookPath}`);
  app.post(webhookPath, (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
  });
}

// Routes
app.use('/api/users',     require('./routes/users'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/analytics', require('./routes/analytics'));

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// Bot logic
require('./services/botHandlers')(bot, prisma);
require('./services/scheduler')(bot, prisma);

app.listen(PORT, () => console.log(`Again backend running on :${PORT}`));
