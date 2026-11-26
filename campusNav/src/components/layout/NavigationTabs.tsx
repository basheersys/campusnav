import { Box, Map, ScanEye, ShieldPlus } from 'lucide-react';
import { useNavigationStore } from '../../stores/navigation-store';

const tabs = [
  { id: 'map', label: 'Map', icon: Map },
  { id: 'threed', label: '3D campus', icon: Box },
  { id: 'panorama', label: '360° tour', icon: ScanEye },
  { id: 'emergency', label: 'Safety', icon: ShieldPlus },
] as const;

export function NavigationTabs() {
  const { activeView, setActiveView } = useNavigationStore();
  return (
    <nav className="atlas-tabs" aria-label="Campus navigation modes">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          id={`tab-btn-${id}`}
          aria-current={activeView === id ? 'page' : undefined}
          onClick={() => setActiveView(id)}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
