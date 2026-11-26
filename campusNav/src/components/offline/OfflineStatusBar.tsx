import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useNavigationStore } from '../../stores/navigation-store';

export function OfflineStatusBar() {
  const [online, setOnline] = useState(navigator.onLine);
  const { isOfflineSimulated, setIsOfflineSimulated } = useNavigationStore();

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (online && !isOfflineSimulated) return null;

  return (
    <aside role="status" className="flex items-center justify-center gap-2 bg-amber-700 px-4 py-2 text-xs font-semibold text-white">
      <WifiOff className="h-4 w-4 shrink-0" />
      {isOfflineSimulated ? 'Offline preview.' : 'You’re offline.'} The campus map and route planner work with the loaded data.
      {isOfflineSimulated && (
        <button className="underline" onClick={() => setIsOfflineSimulated(false)}>Exit preview</button>
      )}
    </aside>
  );
}
