import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTelegram } from './hooks/useTelegram';
import { useStore } from './store/useStore';
import Home from './screens/Home';
import AddReminder from './screens/AddReminder';
import Analytics from './screens/Analytics';
import Settings from './screens/Settings';
import Nav from './components/Nav';
import Splash from './components/Splash';

export default function App() {
  const { user, ready } = useTelegram();
  const { init, loading, activeTab } = useStore();

  useEffect(() => {
    if (ready && user) init(user);
  }, [ready, user]);

  if (!ready || loading) return <Splash />;

  const screens = { home: Home, add: AddReminder, analytics: Analytics, settings: Settings };
  const Screen = screens[activeTab] || Home;

  return (
    <div className="h-full flex flex-col bg-bg overflow-hidden">
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="h-full"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>
      <Nav />
    </div>
  );
}
