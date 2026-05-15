import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import TaskCard from '../components/TaskCard';
import ProgressRing from '../components/ProgressRing';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

export default function Home() {
  const { user, reminders, analytics } = useStore();

  const completed = reminders.filter(r => r.completed && !r.skipped).length;
  const total = reminders.length;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const pending = reminders.filter(r => !r.completed);
  const done    = reminders.filter(r => r.completed);

  const firstName = user?.firstName || user?.username || '';

  return (
    <div className="h-full scrollable px-4 pt-6 pb-4 flex flex-col gap-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-dim text-sm">{getGreeting()}{firstName ? `, ${firstName}` : '.'}</p>
        <h1 className="text-2xl font-semibold text-text mt-0.5 tracking-tight">Today</h1>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3"
      >
        <StatCard
          label="Streak"
          value={`${analytics?.streak ?? user?.streak ?? 0}`}
          unit="days"
          color="#c8ff00"
          delay={0.1}
        />
        <StatCard
          label="Done"
          value={`${completionPct}%`}
          unit="today"
          color="#4d9fff"
          delay={0.15}
        />
        <StatCard
          label="Score"
          value={analytics ? `${100 - (analytics.procrastinationScore || 0)}` : '—'}
          unit="focus"
          color="#ffb800"
          delay={0.2}
        />
      </motion.div>

      {/* Progress ring + today summary */}
      {total > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-3xl p-4 flex items-center gap-4"
        >
          <ProgressRing
            value={completionPct}
            size={72}
            strokeWidth={5}
            label={`${completed}/${total}`}
            sublabel="tasks"
          />
          <div>
            <p className="text-text font-medium text-sm">
              {completionPct === 100
                ? 'Everything done.'
                : pending.length === 1
                ? '1 task left.'
                : `${pending.length} tasks left.`}
            </p>
            <p className="text-dim text-xs mt-0.5">
              {completionPct >= 80 ? 'Strong day.' : completionPct >= 50 ? 'Halfway there.' : 'Keep going.'}
            </p>
          </div>
        </motion.div>
      )}

      {/* Pending tasks */}
      {pending.length > 0 && (
        <section>
          <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-3">Upcoming</p>
          <div className="flex flex-col gap-2">
            {pending.map((r, i) => <TaskCard key={r.id} reminder={r} index={i} />)}
          </div>
        </section>
      )}

      {/* Completed tasks */}
      {done.length > 0 && (
        <section>
          <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-3">Completed</p>
          <div className="flex flex-col gap-2">
            {done.map((r, i) => <TaskCard key={r.id} reminder={r} index={i} />)}
          </div>
        </section>
      )}

      {/* Empty state */}
      {total === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex-1 flex flex-col items-center justify-center text-center gap-3 pb-16"
        >
          <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center">
            <span className="text-xl">○</span>
          </div>
          <div>
            <p className="text-text font-medium">Nothing scheduled.</p>
            <p className="text-dim text-sm mt-1">Add your first reminder.</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function StatCard({ label, value, unit, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-card border border-border rounded-2xl p-3 flex flex-col gap-1"
    >
      <span className="text-xs text-subtle">{label}</span>
      <span className="text-xl font-semibold" style={{ color }}>{value}</span>
      <span className="text-[10px] text-muted">{unit}</span>
    </motion.div>
  );
}
