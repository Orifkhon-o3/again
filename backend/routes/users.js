const express = require('express');
const router = express.Router();

// GET /api/users/:telegramId
router.get('/:telegramId', async (req, res) => {
  const prisma = req.app.locals.prisma;
  try {
    const user = await prisma.user.findUnique({
      where: { telegramId: req.params.telegramId },
      include: { behaviorAnalytics: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/users — upsert from Mini App
router.post('/', async (req, res) => {
  const prisma = req.app.locals.prisma;
  const { telegramId, username, firstName, timezone } = req.body;
  try {
    const user = await prisma.user.upsert({
      where: { telegramId: String(telegramId) },
      update: { username, firstName, timezone },
      create: { telegramId: String(telegramId), username, firstName, timezone: timezone || 'UTC' }
    });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/users/:telegramId/timezone
router.patch('/:telegramId/timezone', async (req, res) => {
  const prisma = req.app.locals.prisma;
  const { timezone } = req.body;
  try {
    const user = await prisma.user.update({
      where: { telegramId: req.params.telegramId },
      data: { timezone }
    });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
