import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const tabs = [
  {
    id: 'home', label: 'Today',
    icon: (active) => (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"
          stroke="currentColor" strokeWidth={active ? 2 : 1.5} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.15 : 0} />
      </svg>
    )
  },
  {
    id: 'add', label: 'Add',
    icon: (active) => (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={1.5} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.15 : 0}/>
        <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: 'analytics', label: 'Stats',
    icon: (active) => (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
        <path d="M4 20V14M8 20V10M12 20V4M16 20v-6M20 20v-3" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: 'settings', label: 'Settings',
    icon: (active) => (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={active ? 2 : 1.5}/>
        <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
          stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    )
  },
];

export default function Nav() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <nav className="glass border-t border-border px-2 pb-safe">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-2xl transition-colors relative"
            >
              {active && (
                <motion.div
                  layoutId="nav-bg"
                  className="absolute inset-0 bg-surface rounded-2xl"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className={`relative z-10 transition-colors ${active ? 'text-accent' : 'text-subtle'}`}>
                {tab.icon(active)}
              </span>
              <span className={`relative z-10 text-[10px] font-medium tracking-wide transition-colors ${active ? 'text-accent' : 'text-subtle'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
