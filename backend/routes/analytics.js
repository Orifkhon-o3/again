const express = require('express');
const router = express.Router();

// GET /api/analytics/:telegramId
router.get('/:telegramId', async (req, res) => {
  const prisma = req.app.locals.prisma;
  try {
    const user = await prisma.user.findUnique({
      where: { telegramId: req.params.telegramId },
      include: { behaviorAnalytics: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Build last 7 days summary
    const now = new Date();
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const dayData = user.behaviorAnalytics?.weeklyData?.[key] || { done: 0, skipped: 0, later: 0 };
      last7.push({ date: key, ...dayData });
    }

    // Completion rate last 7 days
    const totalTasks = last7.reduce((s, d) => s + d.done + d.skipped + d.later, 0);
    const doneTasks  = last7.reduce((s, d) => s + d.done, 0);
    const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    // Productive hours
    const productiveHours = user.behaviorAnalytics?.productiveHours || {};
    const topHours = Object.entries(productiveHours)
      .sort(([,a],[,b]) => b - a)
      .slice(0, 3)
      .map(([h]) => `${h}:00`);

    // Reminder counts
    const reminderCounts = await prisma.reminder.groupBy({
      by: ['completed', 'skipped'],
      where: { userId: user.id },
      _count: true,
    });

    res.json({
      streak: user.streak,
      completionRate,
      procrastinationScore: user.behaviorAnalytics?.procrastinationScore || 0,
      weekly: last7,
      topProductiveHours: topHours,
      ignoredTasks: user.behaviorAnalytics?.ignoredTasks || [],
      reminderCounts,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
