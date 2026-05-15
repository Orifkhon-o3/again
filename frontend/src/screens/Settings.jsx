import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const API = import.meta.env.VITE_API_URL || '';

export default function Settings() {
  const { user } = useStore();
  const [adaptiveReminders, setAdaptiveReminders] = useState(true);
  const [notificationIntensity, setNotificationIntensity] = useState('moderate');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [saved, setSaved] = useState(false);

  async function saveSettings() {
    if (!user) return;
    try {
      await fetch(`${API}/api/users/${user.telegramId}/timezone`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timezone })
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error(e);
    }
  }

  const intensities = ['minimal', 'moderate', 'persistent'];

  return (
    <div className="h-full scrollable px-4 pt-6 pb-4 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-text tracking-tight">Settings</h1>
      </div>

      {/* Profile */}
      {user && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
            <span className="text-accent text-sm font-semibold">
              {(user.firstName || user.username || '?')[0].toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-text font-medium text-sm">{user.firstName || user.username}</p>
            {user.username && <p className="text-dim text-xs">@{user.username}</p>}
          </div>
        </motion.div>
      )}

      {/* Notification intensity */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-card border border-border rounded-2xl p-4"
      >
        <p className="text-text text-sm font-medium mb-1">Follow-up intensity</p>
        <p className="text-dim text-xs mb-3">How often should I check in if you don't respond?</p>
        <div className="grid grid-cols-3 gap-2">
          {intensities.map(i => (
            <button
              key={i}
              onClick={() => setNotificationIntensity(i)}
              className={`py-2 rounded-xl text-xs font-medium transition-all capitalize
                ${notificationIntensity === i
                  ? 'bg-accent text-bg'
                  : 'bg-surface text-dim border border-border hover:border-muted'}`}
            >
              {i}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Adaptive toggle */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center justify-between"
        onClick={() => setAdaptiveReminders(!adaptiveReminders)}
      >
        <div>
          <p className="text-text text-sm font-medium">Adaptive reminders</p>
          <p className="text-dim text-xs mt-0.5">Follow-ups get smarter over time</p>
        </div>
        <div className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${adaptiveReminders ? 'bg-accent' : 'bg-muted'}`}>
          <motion.div
            animate={{ x: adaptiveReminders ? 22 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute top-1 w-4 h-4 rounded-full bg-bg"
          />
        </div>
      </motion.div>

      {/* Timezone */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-card border border-border rounded-2xl p-4"
      >
        <p className="text-text text-sm font-medium mb-1">Timezone</p>
        <p className="text-dim text-xs mb-3">Used to schedule reminders correctly</p>
        <input
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-text text-sm outline-none focus:border-muted transition-colors font-mono"
        />
      </motion.div>

      {/* Save button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        onClick={saveSettings}
        className={`w-full py-4 rounded-2xl font-semibold text-sm transition-all ${
          saved
            ? 'bg-accent/10 text-accent border border-accent/20'
            : 'bg-accent text-bg accent-glow active:scale-[0.98]'
        }`}
      >
        {saved ? 'Saved' : 'Save settings'}
      </motion.button>

      {/* App info */}
      <div className="text-center pb-4">
        <p className="text-muted text-xs">again · v1.0.0</p>
        <p className="text-muted text-[10px] mt-1">adaptive reminder assistant</p>
      </div>
    </div>
  );
}
