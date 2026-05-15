import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

const SUGGESTIONS = [
  'Study Physics at 21:00',
  'Gym tomorrow 7am',
  'Read for 20 minutes at 22:00',
  'Meditate in 30 minutes',
];

export default function AddReminder() {
  const { createReminder, setActiveTab } = useStore();

  const [naturalInput, setNaturalInput] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [adaptive, setAdaptive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!naturalInput.trim()) return;
    setLoading(true);
    setError('');
    try {
      const reminder = await createReminder({
        title: naturalInput.trim(),
        naturalLanguage: naturalInput.trim(),
        recurring,
        adaptiveEnabled: adaptive,
      });

      if (reminder?.error) {
        setError("Couldn't parse that time. Try: 'Study at 21:00'");
      } else {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setNaturalInput('');
          setActiveTab('home');
        }, 1200);
      }
    } catch (e) {
      setError('Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-full scrollable px-4 pt-6 pb-4 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-text tracking-tight">New reminder</h1>
        <p className="text-dim text-sm mt-1">Use natural language.</p>
      </div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-2xl p-4"
      >
        <textarea
          value={naturalInput}
          onChange={(e) => setNaturalInput(e.target.value)}
          placeholder="Study Physics at 21:00"
          className="w-full bg-transparent text-text placeholder-muted text-base resize-none outline-none h-20 font-sans"
          autoFocus
        />

        {error && (
          <p className="text-rose text-xs mt-2">{error}</p>
        )}
      </motion.div>

      {/* Suggestions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-2">Examples</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setNaturalInput(s)}
              className="text-xs text-dim border border-border rounded-full px-3 py-1.5 bg-surface hover:border-muted hover:text-text active:scale-95 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Toggles */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col gap-3"
      >
        <Toggle
          label="Recurring"
          desc="Repeat automatically"
          value={recurring}
          onChange={setRecurring}
        />
        <Toggle
          label="Adaptive follow-ups"
          desc="I'll check in if you don't respond"
          value={adaptive}
          onChange={setAdaptive}
        />
      </motion.div>

      {/* Submit */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-auto"
      >
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full py-4 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center gap-2"
            >
              <span className="text-accent font-medium">Saved</span>
            </motion.div>
          ) : (
            <motion.button
              key="btn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleSubmit}
              disabled={!naturalInput.trim() || loading}
              className="w-full py-4 rounded-2xl bg-accent text-bg font-semibold text-sm disabled:opacity-30 active:scale-[0.98] transition-all accent-glow"
            >
              {loading ? 'Saving…' : 'Save reminder'}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div
      className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center justify-between"
      onClick={() => onChange(!value)}
    >
      <div>
        <p className="text-text text-sm font-medium">{label}</p>
        <p className="text-dim text-xs mt-0.5">{desc}</p>
      </div>
      <div className={`w-11 h-6 rounded-full transition-colors relative ${value ? 'bg-accent' : 'bg-muted'}`}>
        <motion.div
          animate={{ x: value ? 22 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 w-4 h-4 rounded-full bg-bg"
        />
      </div>
    </div>
  );
}
