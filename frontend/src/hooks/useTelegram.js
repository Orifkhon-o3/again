import { useEffect, useState } from 'react';

export function useTelegram() {
  const [tg, setTg] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const tgApp = window.Telegram?.WebApp;

    if (tgApp) {
      tgApp.ready();
      tgApp.expand();
      tgApp.setHeaderColor('#0a0a0a');
      tgApp.setBackgroundColor('#0a0a0a');
      setTg(tgApp);

      const initUser = tgApp.initDataUnsafe?.user;
      if (initUser) {
        setUser(initUser);
      } else {
        // Dev fallback
        setUser({ id: 12345678, username: 'devuser', first_name: 'Dev' });
      }
    } else {
      // Dev fallback
      setUser({ id: 12345678, username: 'devuser', first_name: 'Dev' });
    }

    setReady(true);
  }, []);

  return { tg, user, ready };
}
