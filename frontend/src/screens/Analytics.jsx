import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStore } from '../store/useStore';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatDate(isoDate) {
  const d = new Date(isoDate);
  return DAY_LABELS[d.getDay() === 0 ? 6 : d.getDay() - 1];
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 text-xs">
      <p className="text-accent font-medium">{d?.done ?? 0} done</p>
      <p className="text-rose">{(d?.skipped ?? 0) + (d?.later ?? 0)} postponed</p>
    </div>
  );
};

export default function Analytics() {
  const { analytics, user } = useStore();

  if (!analytics) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-dim text-sm">No data yet.</p>
      </div>
    );
  }

  const weekly = analytics.weekly || [];
  const chartData = weekly.map(d => ({
    ...d,
    name: formatDate(d.date),
    total: d.done + (d.skipped || 0) + (d.later || 0),
  }));

  const today = new Date().toISOString().split('T')[0];
  const todayData = weekly.find(d => d.date === today);
  const todayPct = todayData
    ? Math.round((todayData.done / Math.max(1, todayData.done + todayData.skipped + todayData.later)) * 100)
    : 0;

  return (
    <div className="h-full scrollable px-4 pt-6 pb-4 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-text tracking-tight">Analytics</h1>
        <p className="text-dim text-sm mt-1">Last 7 days</p>
      </div>

      {/* Summary cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 gap-3"
      >
        <SummaryCard label="Streak" value={`${analytics.streak}`} unit="days" color="#c8ff00" />
        <SummaryCard label="Completion" value={`${analytics.completionRate}%`} unit="7-day avg" color="#4d9fff" />
        <SummaryCard label="Focus score" value={`${100 - analytics.procrastinationScore}`} unit="out of 100" color="#ffb800" />
        <SummaryCard label="Today" value={`${todayPct}%`} unit="complete" color="#c8ff00" />
      </motion.div>

      {/* Weekly chart */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-3xl p-4"
      >
        <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-4">Weekly completions</p>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chartData} barSize={20} barGap={4}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} cursor={false} />
              <Bar dataKey="done" radius={[4,4,0,0]}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.done > 0 ? '#c8ff00' : '#1f1f1f'}
                    fillOpacity={entry.done > 0 ? 1 : 1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-24 flex items-center justify-center">
            <p className="text-subtle text-xs">Complete tasks to see data</p>
          </div>
        )}
      </motion.div>

      {/* Procrastination heatmap */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-card border border-border rounded-3xl p-4"
      >
        <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-4">Procrastination pattern</p>
        <div className="grid grid-cols-7 gap-1.5">
          {chartData.map((d, i) => {
            const total = d.done + (d.skipped || 0) + (d.later || 0);
            const procPct = total > 0 ? ((d.skipped + d.later) / total) : 0;
            const opacity = 0.1 + procPct * 0.9;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className="w-full aspect-square rounded-lg"
                  style={{ background: `rgba(255, 77, 109, ${opacity})` }}
                />
                <span className="text-[9px] text-subtle">{d.name}</span>
              </div>
            );
          })}
        </div>
        <p className="text-dim text-xs mt-3">Darker = more postponed</p>
      </motion.div>

      {/* Most ignored tasks */}
      {analytics.ignoredTasks?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-3xl p-4"
        >
          <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-3">Often skipped</p>
          <div className="flex flex-col gap-2">
            {analytics.ignoredTasks.slice(0, 5).map((task, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-rose flex-shrink-0" />
                <span className="text-sm text-text truncate">{task}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Productive hours */}
      {analytics.topProductiveHours?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-card border border-border rounded-3xl p-4"
        >
          <p className="text-subtle text-xs font-medium uppercase tracking-widest mb-3">Most productive</p>
          <div className="flex gap-2">
            {analytics.topProductiveHours.map((h, i) => (
              <div key={i} className="bg-surface border border-border rounded-xl px-3 py-2 text-center">
                <p className="text-accent font-mono text-sm font-medium">{h}</p>
                <p className="text-dim text-[10px] mt-0.5">#{i + 1}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, unit, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card border border-border rounded-2xl p-3"
    >
      <p className="text-subtle text-xs">{label}</p>
      <p className="text-xl font-semibold mt-1" style={{ color }}>{value}</p>
      <p className="text-[10px] text-muted mt-0.5">{unit}</p>
    </motion.div>
  );
}
