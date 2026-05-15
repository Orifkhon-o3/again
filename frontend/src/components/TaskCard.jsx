import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export default function TaskCard({ reminder, index }) {
  const { updateReminder, deleteReminder } = useStore();
  const [removing, setRemoving] = useState(false);

  const status = reminder.completed
    ? (reminder.skipped ? 'skipped' : 'done')
    : reminder.triggered ? 'overdue'
    : 'pending';

  const statusColors = {
    done: 'text-accent',
    skipped: 'text-subtle',
    overdue: 'text-amber',
    pending: 'text-dim',
  };

  async function handle(action) {
    setRemoving(true);
    setTimeout(async () => {
      if (action === 'done') await updateReminder(reminder.id, { completed: true });
      else if (action === 'skip') await updateReminder(reminder.id, { completed: true, skipped: true });
      else if (action === 'later') {
        await deleteReminder(reminder.id);
        // The bot will handle snooze; from the Mini App we just remove it
      }
    }, 300);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: removing ? 0 : 1, y: removing ? -8 : 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`bg-card border border-border rounded-2xl p-4 ${reminder.completed ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className={`font-medium truncate ${reminder.completed ? 'line-through text-subtle' : 'text-text'}`}>
            {reminder.title}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-dim font-mono">{formatTime(reminder.reminderTime)}</span>
            {reminder.recurring && (
              <span className="text-[10px] text-subtle border border-muted rounded-full px-2 py-0.5">recurring</span>
            )}
            {status === 'overdue' && (
              <span className="text-[10px] text-amber border border-amber/20 rounded-full px-2 py-0.5 bg-amber/5">overdue</span>
            )}
          </div>
        </div>
        <div className={`text-xs font-medium ${statusColors[status]}`}>
          {status === 'done' && '✓'}
          {status === 'skipped' && '×'}
          {status === 'overdue' && '⏰'}
        </div>
      </div>

      {!reminder.completed && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => handle('done')}
            className="flex-1 text-xs font-medium py-2 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 active:scale-95 transition-all"
          >
            Done
          </button>
          <button
            onClick={() => handle('later')}
            className="flex-1 text-xs font-medium py-2 rounded-xl bg-surface text-dim hover:text-text active:scale-95 transition-all"
          >
            Later
          </button>
          <button
            onClick={() => handle('skip')}
            className="flex-1 text-xs font-medium py-2 rounded-xl bg-surface text-dim hover:text-rose active:scale-95 transition-all"
          >
            Skip
          </button>
        </div>
      )}
    </motion.div>
  );
}
