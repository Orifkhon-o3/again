const cron = require('node-cron');

const FOLLOW_UPS = [
  { minutes: 10, count: 0, message: (title) => `Still planning to do "${title}"?` },
  { minutes: 20, count: 1, message: () => `Want to do only 10 minutes instead?` },
  { minutes: 30, count: 2, message: (title) => `You've postponed this a few times now.` },
];

module.exports = function scheduler(bot, prisma) {

  // Every minute — fire due reminders
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    const windowStart = new Date(now.getTime() - 60 * 1000);

    try {
      // Find reminders due in the last minute that haven't been triggered
      const due = await prisma.reminder.findMany({
        where: {
          reminderTime: { gte: windowStart, lte: now },
          triggered: false,
          completed: false,
        },
        include: { user: true }
      });

      for (const reminder of due) {
        const chatId = reminder.user.telegramId;
        await bot.sendMessage(chatId, `⏰ ${reminder.title}`, {
          reply_markup: {
            inline_keyboard: [[
              { text: '✓ Done',  callback_data: `done_${reminder.title}` },
              { text: '↻ Later', callback_data: `later_${reminder.title}` },
              { text: '× Skip',  callback_data: `skip_${reminder.title}` },
            ]]
          }
        });

        await prisma.reminder.update({
          where: { id: reminder.id },
          data: { triggered: true }
        });

        // Handle recurring reminders — schedule next occurrence
        if (reminder.recurring && reminder.recurringPattern) {
          const chrono = require('chrono-node');
          const next = chrono.parse(reminder.recurringPattern, now, { forwardDate: true });
          if (next.length) {
            const nextTime = next[0].start.date();
            if (nextTime > now) {
              await prisma.reminder.create({
                data: {
                  userId: reminder.userId,
                  title: reminder.title,
                  reminderTime: nextTime,
                  recurring: true,
                  recurringPattern: reminder.recurringPattern,
                  adaptiveEnabled: reminder.adaptiveEnabled,
                }
              });
            }
          }
        }
      }

      // Follow-up checks
      const triggered = await prisma.reminder.findMany({
        where: {
          triggered: true,
          completed: false,
          adaptiveEnabled: true,
          reminderTime: {
            gte: new Date(now.getTime() - 35 * 60 * 1000),
            lte: new Date(now.getTime() - 9 * 60 * 1000),
          }
        },
        include: { user: true }
      });

      for (const reminder of triggered) {
        const elapsedMinutes = (now - new Date(reminder.reminderTime)) / 1000 / 60;

        for (const followUp of FOLLOW_UPS) {
          if (
            elapsedMinutes >= followUp.minutes &&
            reminder.followUpCount === followUp.count
          ) {
            await bot.sendMessage(
              reminder.user.telegramId,
              followUp.message(reminder.title)
            );
            await prisma.reminder.update({
              where: { id: reminder.id },
              data: { followUpCount: followUp.count + 1 }
            });
            break;
          }
        }
      }

    } catch (err) {
      console.error('Scheduler error:', err.message);
    }
  });

  console.log('Scheduler running.');
};
