import { ChevronDown, MapPinned, Moon, Search, Settings2, Sun, Siren } from 'lucide-react';
import { useCampusStore } from '../../stores/campus-store';
import { usePreferencesStore } from '../../stores/preferences-store';
import { useNavigationStore } from '../../stores/navigation-store';
import { NavigationTabs } from './NavigationTabs';

export function Header() {
  const { activeCampus, availableCampuses, setActiveCampus } = useCampusStore();
  const { theme, toggleTheme } = usePreferencesStore();
  const { setActiveView, setSearchModalOpen, setSettingsModalOpen, setEmergencyModalOpen } =
    useNavigationStore();

  return (
    <header className="atlas-header">
      <button className="atlas-brand" onClick={() => setActiveView('map')} aria-label="CampusNav home">
        <span className="atlas-logo">
          <MapPinned size={22} strokeWidth={2.1} />
        </span>
        Campus<span className="brand-nav">Nav</span>
      </button>
      <label className="campus-picker">
        <span className="campus-dot" />
        <span>{activeCampus.shortName}</span>
        <ChevronDown size={14} />
        <select
          id="select-campus-dropdown"
          aria-label="Select campus"
          value={activeCampus.id}
          onChange={(e) => setActiveCampus(e.target.value)}
        >
          {availableCampuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <NavigationTabs />
      <div className="atlas-tools">
        <button
          id="btn-header-search-bar"
          aria-label="Search campus"
          title="Search campus"
          onClick={() => setSearchModalOpen(true)}
        >
          <Search />
        </button>
        <button
          id="btn-header-theme-toggle"
          aria-label="Toggle theme"
          title="Toggle theme"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
        <button
          id="btn-header-settings"
          aria-label="Settings"
          title="Settings"
          onClick={() => setSettingsModalOpen(true)}
        >
          <Settings2 />
        </button>
        <button
          id="btn-header-sos"
          className="atlas-sos"
          onClick={() => setEmergencyModalOpen(true)}
          title="Emergency contact directory"
        >
          <Siren />
          <span>SOS</span>
        </button>
      </div>
    </header>
  );
}
