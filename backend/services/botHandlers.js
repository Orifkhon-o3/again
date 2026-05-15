const chrono = require('chrono-node');

const REMINDER_KEYBOARD = (task) => ({
  reply_markup: {
    inline_keyboard: [[
      { text: '✓ Done',  callback_data: `done_${task}` },
      { text: '↻ Later', callback_data: `later_${task}` },
      { text: '× Skip',  callback_data: `skip_${task}` },
    ]]
  }
});

module.exports = function botHandlers(bot, prisma) {

  // /start
  bot.onText(/\/start/, async (msg) => {
    const { id: telegramId, username, first_name } = msg.from;

    await prisma.user.upsert({
      where: { telegramId: String(telegramId) },
      update: {},
      create: {
        telegramId: String(telegramId),
        username: username || null,
        firstName: first_name || null,
      }
    });

    const name = first_name || username || 'there';
    bot.sendMessage(msg.chat.id,
      `Hey ${name}.\n\nI'll remind you about things and follow up if you ignore them.\n\nTry:\n_remind me Study Physics at 21:30_\n_remind me Gym every monday 6pm_`,
      { parse_mode: 'Markdown' }
    );
  });

  // Natural language reminder creation
  bot.on('message', async (msg) => {
    const text = msg.text;
    if (!text) return;
    if (text.startsWith('/')) return;

    const lower = text.toLowerCase();
    if (!lower.startsWith('remind me')) return;

    const telegramId = String(msg.from.id);

    let user = await prisma.user.findUnique({ where: { telegramId } });
    if (!user) {
      user = await prisma.user.create({
        data: { telegramId, username: msg.from.username || null, firstName: msg.from.first_name || null }
      });
    }

    // Extract title — everything after "remind me" before time keywords
    const withoutPrefix = text.replace(/^remind me\s*/i, '');

    // Parse natural language time with chrono
    const parsed = chrono.parse(withoutPrefix, new Date(), { forwardDate: true });

    if (!parsed.length) {
      return bot.sendMessage(msg.chat.id,
        `Couldn't figure out the time.\n\nTry:\n_remind me Study at 21:30_\n_remind me Gym in 2 hours_`,
        { parse_mode: 'Markdown' }
      );
    }

    const dateResult = parsed[0];
    const reminderTime = dateResult.start.date();
    const title = withoutPrefix
      .replace(dateResult.text, '')
      .replace(/\bat\b|\bin\b|\bon\b/gi, '')
      .trim();

    if (!title) {
      return bot.sendMessage(msg.chat.id, `What do you want to be reminded about?`);
    }

    // Recurring detection
    const recurringKeywords = ['every', 'daily', 'weekly', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const isRecurring = recurringKeywords.some(k => lower.includes(k));

    await prisma.reminder.create({
      data: {
        userId: user.id,
        title,
        reminderTime,
        recurring: isRecurring,
        recurringPattern: isRecurring ? withoutPrefix : null,
        adaptiveEnabled: true,
      }
    });

    const timeStr = reminderTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const dateStr = reminderTime.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

    bot.sendMessage(msg.chat.id,
      `Saved.\n\n*${title}*\n${dateStr} at ${timeStr}${isRecurring ? ' · recurring' : ''}`,
      { parse_mode: 'Markdown' }
    );
  });

  // Callback buttons
  bot.on('callback_query', async (query) => {
    const { data, message } = query;
    const chatId = message.chat.id;
    const telegramId = String(query.from.id);

    bot.answerCallbackQuery(query.id);

    const user = await prisma.user.findUnique({ where: { telegramId } });
    if (!user) return;

    if (data.startsWith('done_')) {
      const title = data.slice(5);
      const reminder = await prisma.reminder.findFirst({
        where: { userId: user.id, title, completed: false }
      });
      if (reminder) {
        await prisma.reminder.update({ where: { id: reminder.id }, data: { completed: true } });
        await prisma.reminderResponse.create({ data: { reminderId: reminder.id, responseType: 'done' } });
        await updateStreak(prisma, user.id);
        await updateAnalytics(prisma, user.id, 'done', title);
      }
      bot.sendMessage(chatId, `✓ ${title}`);
    }

    else if (data.startsWith('later_')) {
      const title = data.slice(6);
      const reminder = await prisma.reminder.findFirst({
        where: { userId: user.id, title, completed: false }
      });
      if (reminder) {
        await prisma.reminderResponse.create({ data: { reminderId: reminder.id, responseType: 'later' } });
        await updateAnalytics(prisma, user.id, 'later', title);

        const newTime = new Date(Date.now() + 10 * 60 * 1000);
        await prisma.reminder.create({
          data: {
            userId: user.id,
            title,
            reminderTime: newTime,
            adaptiveEnabled: reminder.adaptiveEnabled,
          }
        });
      }
      bot.sendMessage(chatId, `10 minutes.`);
    }

    else if (data.startsWith('skip_')) {
      const title = data.slice(5);
      const reminder = await prisma.reminder.findFirst({
        where: { userId: user.id, title, completed: false }
      });
      if (reminder) {
        await prisma.reminder.update({ where: { id: reminder.id }, data: { completed: true, skipped: true } });
        await prisma.reminderResponse.create({ data: { reminderId: reminder.id, responseType: 'skip' } });
        await updateAnalytics(prisma, user.id, 'skip', title);
      }
      bot.sendMessage(chatId, `Skipped.`);
    }

    else if (data.startsWith('later_time_')) {
      // Respond with time picker prompt
      const title = data.slice(11);
      bot.sendMessage(chatId, `When? (e.g. "in 30 minutes" or "at 22:00")`, {
        reply_markup: { force_reply: true }
      });
    }
  });
};

async function updateStreak(prisma, userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  await prisma.user.update({
    where: { id: userId },
    data: { streak: user.streak + 1 }
  });
}

async function updateAnalytics(prisma, userId, responseType, title) {
  let analytics = await prisma.behaviorAnalytics.findUnique({ where: { userId } });

  if (!analytics) {
    analytics = await prisma.behaviorAnalytics.create({
      data: { userId, ignoredTasks: [], productiveHours: {}, weeklyData: {} }
    });
  }

  const now = new Date();
  const hour = now.getHours();
  const dayKey = now.toISOString().split('T')[0];

  const productiveHours = analytics.productiveHours || {};
  const weeklyData = analytics.weeklyData || {};
  const ignoredTasks = analytics.ignoredTasks || [];

  if (responseType === 'done') {
    productiveHours[hour] = (productiveHours[hour] || 0) + 1;
    weeklyData[dayKey] = weeklyData[dayKey] || { done: 0, skipped: 0, later: 0 };
    weeklyData[dayKey].done += 1;
  } else if (responseType === 'skip') {
    weeklyData[dayKey] = weeklyData[dayKey] || { done: 0, skipped: 0, later: 0 };
    weeklyData[dayKey].skipped += 1;
    if (!ignoredTasks.includes(title)) ignoredTasks.push(title);
  } else if (responseType === 'later') {
    weeklyData[dayKey] = weeklyData[dayKey] || { done: 0, skipped: 0, later: 0 };
    weeklyData[dayKey].later += 1;
  }

  // Recalculate procrastination score
  const total = Object.values(weeklyData).reduce((sum, d) => sum + d.done + d.skipped + d.later, 0);
  const bad = Object.values(weeklyData).reduce((sum, d) => sum + d.skipped + d.later, 0);
  const procrastinationScore = total > 0 ? Math.round((bad / total) * 100) : 0;

  await prisma.behaviorAnalytics.update({
    where: { userId },
    data: { productiveHours, weeklyData, ignoredTasks, procrastinationScore }
  });
}
