import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  MapPin,
  Accessibility,
  Building,
  Navigation,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import type { CampusLocation, LocationCategory } from '../../types/location';
import { useNavigationStore } from '../../stores/navigation-store';

export function GlobalSearchModal() {
  const {
    isSearchModalOpen,
    setSearchModalOpen,
    setInspectedLocation,
    navigateToLocationDirectly,
    setActiveView,
  } = useNavigationStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyAccessible, setOnlyAccessible] = useState(false);

  // Global Cmd+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(!isSearchModalOpen);
      } else if (e.key === 'Escape' && isSearchModalOpen) {
        setSearchModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen]);

  const filteredLocations = useMemo(() => {
    return CAMPUS_LOCATIONS.filter((loc) => {
      // Category filter
      if (selectedCategory !== 'all' && loc.category !== selectedCategory) {
        return false;
      }
      // Accessibility filter
      if (onlyAccessible && !loc.accessibility.wheelchairAccessible) {
        return false;
      }
      // Search text query
      if (!query.trim()) return true;

      const q = query.toLowerCase();
      const matchesName = loc.name.toLowerCase().includes(q);
      const matchesBuilding = loc.buildingName.toLowerCase().includes(q);
      const matchesRoom = loc.roomNumber?.toLowerCase().includes(q);
      const matchesDesc = loc.description.toLowerCase().includes(q);
      const matchesTags = loc.tags.some((t) => t.toLowerCase().includes(q));
      const matchesAmenities = loc.amenities.some((a) => a.toLowerCase().includes(q));

      return matchesName || matchesBuilding || matchesRoom || matchesDesc || matchesTags || matchesAmenities;
    });
  }, [query, selectedCategory, onlyAccessible]);

  if (!isSearchModalOpen) return null;

  const handleSelectLocation = (loc: CampusLocation) => {
    setActiveView('map');
    setInspectedLocation(loc);
    setSearchModalOpen(false);
  };

  const handleRouteTo = (loc: CampusLocation) => {
    navigateToLocationDirectly(loc.id, false);
    setSearchModalOpen(false);
  };

  const categories: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Places' },
    { id: 'department', label: 'Academic Wings' },
    { id: 'laboratory', label: 'Labs & Research' },
    { id: 'library', label: 'Libraries' },
    { id: 'cafeteria', label: 'Food & Dining' },
    { id: 'health', label: 'Health Center' },
    { id: 'sports', label: 'Sports & Fitness' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-20 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Search campus places"
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            aria-label="Search campus places"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search departments, labs, classrooms, ATMs, ramps..."
            className="w-full bg-transparent text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-slate-600 p-1"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setSearchModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters Bar */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 min-w-max">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer min-w-max pl-2 border-l border-slate-200 dark:border-slate-800">
            <input
              type="checkbox"
              checked={onlyAccessible}
              onChange={(e) => setOnlyAccessible(e.target.checked)}
              className="rounded text-blue-600 w-3.5 h-3.5"
            />
            <span>♿ Accessible Only</span>
          </label>
        </div>

        {/* Results List */}
        <div className="p-3 overflow-y-auto space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredLocations.length > 0 ? (
            filteredLocations.map((loc) => (
              <div
                key={loc.id}
                className="p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors flex items-center justify-between gap-4 group"
              >
                <button type="button" onClick={() => handleSelectLocation(loc)} className="flex items-start gap-3 min-w-0 flex-1 text-left">
                  <span className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Building className="w-5 h-5" />
                  </span>

                  <span className="min-w-0">
                    <span className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {loc.name}
                      </strong>
                      {loc.roomNumber && (
                        <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {loc.roomNumber}
                        </span>
                      )}
                      {loc.accessibility.wheelchairAccessible && (
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 flex items-center gap-0.5">
                          <Accessibility className="w-3 h-3" /> Barrier-Free
                        </span>
                      )}
                    </span>

                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {loc.buildingName} • Floor {loc.floor}
                    </span>
                  </span>
                </button>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    aria-label={`Directions to ${loc.name}`}
                    onClick={() => handleRouteTo(loc)}
                    className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors"
                    title="Plan Route"
                  >
                    <Navigation className="w-4 h-4" />
                  </button>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center">
              <Search className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No matching locations found
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try searching for "library", "robotics", "food", or "clinic".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
