import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  LocateFixed,
  MapPin,
  ScanEye,
  Search,
  Utensils,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';
import { useCampusStore } from '../../stores/campus-store';
import { RoutePlanner } from '../routing/RoutePlanner';
import tourPhoto from '../../assets/tour-preview.jpg';

const places = [
  {
    id: 'loc-central-library',
    name: 'Central Library',
    kind: 'Library',
    icon: BookOpen,
    color: 'violet',
  },
  {
    id: 'loc-central-cafeteria',
    name: 'Green Canopy Food Court',
    kind: 'Food & drink',
    icon: Utensils,
    color: 'amber',
  },
  {
    id: 'loc-ece-block',
    name: 'ECE Complex',
    kind: 'Academic building',
    icon: GraduationCap,
    color: 'blue',
  },
];

export function CampusPanel() {
  const [expanded, setExpanded] = useState(true);
  const { setSearchModalOpen, setActiveView, setInspectedLocation, setQrScanModalOpen } =
    useNavigationStore();
  const campus = useCampusStore((s) => s.activeCampus);
  return (
    <aside id="route-planner-section" className="campus-panel" aria-label="Campus guide and directions">
      <div className="panel-intro">
        <div className="panel-heading">
          <div>
            <h1>Explore campus</h1>
            <p>
              <MapPin size={13} />
              {campus.shortName} <span>·</span> {campus.city.split(',')[0]}
            </p>
          </div>
          <button
            className="sheet-toggle"
            aria-label={expanded ? 'Collapse campus panel' : 'Expand campus panel'}
            aria-expanded={expanded}
            aria-controls="campus-panel-body"
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDown size={20} />
          </button>
        </div>
        <button className="atlas-search" onClick={() => setSearchModalOpen(true)}>
          <Search size={18} />
          <span>Search campus places</span>
          <kbd>⌘ / Ctrl K</kbd>
        </button>
      </div>
      <div id="campus-panel-body" className={expanded ? 'panel-body' : 'panel-body sheet-collapsed'}>
        <RoutePlanner />
        <section className="places-section">
          <div className="section-heading">
            <h2>Popular places</h2>
            <button onClick={() => setSearchModalOpen(true)}>
              View all <ChevronRight size={13} />
            </button>
          </div>
          {places.map(({ id, name, kind, icon: Icon, color }) => (
            <button
              className="place-row"
              key={id}
              onClick={() => setInspectedLocation(CAMPUS_LOCATIONS.find((loc) => loc.id === id)!)}
            >
              <span className={`place-icon ${color}`}>
                <Icon size={17} />
              </span>
              <span>
                <strong>{name}</strong>
                <small>{kind}</small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
        </section>
        <button
          className="tour-card"
          onClick={() => setActiveView('panorama')}
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(17,36,31,.9),rgba(17,36,31,.22)),url(${tourPhoto})`,
          }}
        >
          <span>
            <ScanEye size={19} />
            <strong>Virtual campus tour</strong>
            <small>Explore in 360°</small>
          </span>
          <ArrowUpRight size={18} />
        </button>
        <button className="qr-link" onClick={() => setQrScanModalOpen(true)}>
          <LocateFixed size={15} /> Set start from a campus sign <ChevronRight size={14} />
        </button>
      </div>
    </aside>
  );
}
