import { ChevronDown, Layers } from 'lucide-react';
import { useNavigationStore } from '../../stores/navigation-store';

export function FloorSelector() {
  const { selectedFloor, setSelectedFloor } = useNavigationStore();
  return (
    <label className="floor-select map-surface">
      <Layers size={15} />
      <span>{selectedFloor === 0 ? 'Ground floor' : `Floor ${selectedFloor}`}</span>
      <ChevronDown size={13} />
      <select
        aria-label="Map floor"
        value={selectedFloor}
        onChange={(e) => setSelectedFloor(Number(e.target.value))}
      >
        {[0, 1, 2, 3, 4].map((n) => (
          <option key={n} value={n}>
            {n === 0 ? 'Ground floor' : `Floor ${n}`}
          </option>
        ))}
      </select>
    </label>
  );
}
