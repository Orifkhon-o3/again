const express = require('express');
const router = express.Router();
const chrono = require('chrono-node');

// GET /api/reminders/:telegramId — today's reminders
router.get('/:telegramId', async (req, res) => {
  const prisma = req.app.locals.prisma;
  try {
    const user = await prisma.user.findUnique({ where: { telegramId: req.params.telegramId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay   = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const reminders = await prisma.reminder.findMany({
      where: {
        userId: user.id,
        reminderTime: { gte: startOfDay, lt: endOfDay }
      },
      orderBy: { reminderTime: 'asc' }
    });

    res.json(reminders);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/reminders/:telegramId/all — paginated
router.get('/:telegramId/all', async (req, res) => {
  const prisma = req.app.locals.prisma;
  const { page = 0 } = req.query;
  try {
    const user = await prisma.user.findUnique({ where: { telegramId: req.params.telegramId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const reminders = await prisma.reminder.findMany({
      where: { userId: user.id },
      orderBy: { reminderTime: 'desc' },
      take: 20,
      skip: Number(page) * 20
    });
    res.json(reminders);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/reminders — create from Mini App
router.post('/', async (req, res) => {
  const prisma = req.app.locals.prisma;
  const { telegramId, title, naturalLanguage, reminderTime, recurring, adaptiveEnabled } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { telegramId: String(telegramId) } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    let parsedTime = reminderTime ? new Date(reminderTime) : null;

    // Parse natural language if provided
    if (naturalLanguage && !parsedTime) {
      const parsed = chrono.parse(naturalLanguage, new Date(), { forwardDate: true });
      if (parsed.length) parsedTime = parsed[0].start.date();
    }

    if (!parsedTime) return res.status(400).json({ error: 'Could not parse reminder time' });

    const reminder = await prisma.reminder.create({
      data: {
        userId: user.id,
        title,
        reminderTime: parsedTime,
        recurring: recurring || false,
        adaptiveEnabled: adaptiveEnabled !== undefined ? adaptiveEnabled : true,
      }
    });
    res.json(reminder);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/reminders/:id — update status
router.patch('/:id', async (req, res) => {
  const prisma = req.app.locals.prisma;
  const { completed, skipped } = req.body;
  try {
    const reminder = await prisma.reminder.update({
      where: { id: req.params.id },
      data: { completed, skipped }
    });
    res.json(reminder);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/reminders/:id
router.delete('/:id', async (req, res) => {
  const prisma = req.app.locals.prisma;
  try {
    await prisma.reminder.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
