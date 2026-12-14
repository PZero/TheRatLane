import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../i18n';
import Icon from './Icon';

// Checks for a new deployed version every minute and whenever the app comes back to the
// foreground; when one is ready, asks the user to refresh.
export default function UpdateBanner() {
  const t = useT();
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(url, reg) {
      if (!reg) return;
      const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      setInterval(check, 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    },
  });
  if (!needRefresh) return null;
  return (
    <div className="update-banner" role="status">
      <Icon name="bolt" size={18} />
      <span>{t('c.update')}</span>
      <button onClick={() => updateServiceWorker(true)}>{t('c.refresh')}</button>
    </div>
  );
}
