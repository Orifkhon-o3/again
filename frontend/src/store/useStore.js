import { create } from 'zustand';

const API = import.meta.env.VITE_API_URL || '';

export const useStore = create((set, get) => ({
  user: null,
  reminders: [],
  analytics: null,
  loading: false,
  activeTab: 'home',

  setActiveTab: (tab) => set({ activeTab: tab }),

  init: async (telegramUser) => {
    set({ loading: true });
    try {
      // Upsert user
      const res = await fetch(`${API}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramId: String(telegramUser.id),
          username: telegramUser.username,
          firstName: telegramUser.first_name,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        })
      });
      const user = await res.json();
      set({ user });

      // Load today's reminders
      await get().fetchReminders(String(telegramUser.id));
      await get().fetchAnalytics(String(telegramUser.id));
    } catch (e) {
      console.error('Init error', e);
    } finally {
      set({ loading: false });
    }
  },

  fetchReminders: async (telegramId) => {
    try {
      const res = await fetch(`${API}/api/reminders/${telegramId}`);
      const reminders = await res.json();
      set({ reminders: Array.isArray(reminders) ? reminders : [] });
    } catch (e) {
      console.error(e);
    }
  },

  fetchAnalytics: async (telegramId) => {
    try {
      const res = await fetch(`${API}/api/analytics/${telegramId}`);
      const analytics = await res.json();
      set({ analytics });
    } catch (e) {
      console.error(e);
    }
  },

  createReminder: async (data) => {
    const { user } = get();
    if (!user) return;
    try {
      const res = await fetch(`${API}/api/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramId: user.telegramId, ...data })
      });
      const reminder = await res.json();
      set((s) => ({ reminders: [...s.reminders, reminder].sort((a,b) => new Date(a.reminderTime) - new Date(b.reminderTime)) }));
      return reminder;
    } catch (e) {
      console.error(e);
    }
  },

  updateReminder: async (id, data) => {
    try {
      await fetch(`${API}/api/reminders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      set((s) => ({
        reminders: s.reminders.map(r => r.id === id ? { ...r, ...data } : r)
      }));
    } catch (e) {
      console.error(e);
    }
  },

  deleteReminder: async (id) => {
    try {
      await fetch(`${API}/api/reminders/${id}`, { method: 'DELETE' });
      set((s) => ({ reminders: s.reminders.filter(r => r.id !== id) }));
    } catch (e) {
      console.error(e);
    }
  },
}));
