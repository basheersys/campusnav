import React, { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Accessibility,
  Navigation2,
  Route,
  AlertCircle,
  Footprints,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  RotateCcw,
  Eye,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';
import { usePreferencesStore } from '../../stores/preferences-store';

export function RoutePlanner() {
  const {
    originId,
    destinationId,
    setOriginId,
    setDestinationId,
    activeRoute,
    isCalculatingRoute,
    routeError,
    selectedAlgorithm,
    selectedProfileId,
    setSelectedProfileId,
    planRoute,
    fallbackToNormalRoute,
    startNavigation,
    clearRoute,
    setBenchmarkModalOpen,
    openMap360Tour,
  } = useNavigationStore();

  const destinationLocation = CAMPUS_LOCATIONS.find((l) => l.id === destinationId);
  const originLocation = CAMPUS_LOCATIONS.find((l) => l.id === originId);
  const targetPanoId = destinationLocation?.panoramaId || originLocation?.panoramaId;

  const {
    wheelchairAccessibleOnly,
    setWheelchairAccessibleOnly,
    voiceGuidance,
    setVoiceGuidance,
    distanceUnit,
  } = usePreferencesStore();

  const [showOptions, setShowOptions] = useState(false);
  const [showDetailedSteps, setShowDetailedSteps] = useState(false);

  // Automatically recalculate route whenever origin, destination, or settings change
  useEffect(() => {
    if (originId && destinationId) {
      planRoute(originId, destinationId);
    }
  }, [originId, destinationId, selectedAlgorithm, selectedProfileId, wheelchairAccessibleOnly]);

  const handleSwap = () => {
    const temp = originId;
    setOriginId(destinationId);
    setDestinationId(temp);
  };

  const formatDistance = (meters: number) => {
    if (distanceUnit === 'feet') {
      return `${Math.round(meters * 3.28084)} ft`;
    }
    return `${meters} m`;
  };

  const isWheelchairActive = wheelchairAccessibleOnly || selectedProfileId === 'accessible';

  return (
    <section className="atlas-directions">
      <div className="section-heading">
        <h2>
          <Route size={17} />
          Directions
        </h2>
        <button
          id="btn-toggle-route-options"
          aria-expanded={showOptions}
          onClick={() => setShowOptions(!showOptions)}
        >
          <SlidersHorizontal size={14} />
          Options
        </button>
      </div>

      {/* Collapsible Advanced Options Panel */}
      {showOptions && (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-xs space-y-2.5 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Accessibility className="w-3.5 h-3.5 text-blue-600" />
              Wheelchair / Barrier-Free
            </span>
            <input
              type="checkbox"
              id="options-wheelchair-checkbox"
              checked={isWheelchairActive}
              onChange={(e) => {
                setWheelchairAccessibleOnly(e.target.checked);
                setSelectedProfileId(e.target.checked ? 'accessible' : 'normal');
              }}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              {voiceGuidance ? (
                <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              Voice Guidance Audio
            </span>
            <input
              type="checkbox"
              id="options-voice-checkbox"
              checked={voiceGuidance}
              onChange={(e) => setVoiceGuidance(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">
              Algorithm: {selectedAlgorithm === 'astar' ? 'A* Search' : 'Dijkstra'}
            </span>
            <button
              id="btn-open-algo-bench"
              onClick={() => setBenchmarkModalOpen(true)}
              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
            >
              Benchmark
            </button>
          </div>
        </div>
      )}

      <div className="route-inputs">
        <label className="route-stop">
          <i className="origin-dot" />
          <span>
            <small>From</small>
            <select
              id="select-route-origin"
              aria-label="Starting location"
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
            >
              <option value="" disabled>
                Choose starting location
              </option>
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </span>
        </label>
        <button
          id="btn-swap-route-points"
          className="swap-stops"
          title="Swap locations"
          aria-label="Swap locations"
          onClick={handleSwap}
        >
          <ArrowUpDown size={15} />
        </button>
        <label className="route-stop">
          <i className="destination-dot" />
          <span>
            <small>To</small>
            <select
              id="select-route-destination"
              aria-label="Destination location"
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
            >
              <option value="" disabled>
                Choose destination
              </option>
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </span>
        </label>
      </div>

      {/* Error Message */}
      {routeError && (
        <div
          id="route-error-banner"
          className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span className="font-semibold">{routeError.message}</span>
          </div>
          {routeError.canFallbackToNormal && (
            <button
              id="btn-fallback-normal-route"
              onClick={fallbackToNormalRoute}
              className="self-start px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Show Standard Route</span>
            </button>
          )}
        </div>
      )}

      {/* Calculating indicator */}
      {isCalculatingRoute && (
        <div className="py-2 text-center text-xs text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-2">
          <div className="w-3.5 h-3.5 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
          <span>Calculating shortest accessible path...</span>
        </div>
      )}

      {/* Route Summary & Primary Start Navigation Action */}
      {!isCalculatingRoute && activeRoute && (
        <div className="space-y-3">
          <div className="route-summary">
            <span className="walk-icon">
              <Footprints size={18} />
            </span>
            <div>
              <strong>{activeRoute.estimatedDurationMinutes} min</strong>
              <span> · {formatDistance(activeRoute.totalDistanceMeters)}</span>
              <small>
                {activeRoute.isWheelchairAccessible ? 'Step-free walking route' : 'Walking route'}
              </small>
            </div>
            <button id="clear-active-route-btn" onClick={clearRoute} title="Clear route">
              Clear
            </button>
          </div>
          <div className="route-actions">
            <button id="btn-start-live-navigation" className="start-route" onClick={startNavigation}>
              <Navigation2 size={16} />
              Start navigation
            </button>
            {targetPanoId && (
              <button
                id="btn-preview-route-360"
                className="view-route"
                onClick={() => openMap360Tour(targetPanoId, 'pip')}
                title="Preview destination in 360°"
              >
                <Eye size={15} />
                360°
              </button>
            )}
          </div>

          {/* Collapsible Steps list */}
          <button
            id="btn-toggle-route-steps"
            aria-expanded={showDetailedSteps}
            onClick={() => setShowDetailedSteps(!showDetailedSteps)}
            className="w-full text-center text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium py-1 flex items-center justify-center gap-1"
          >
            <span>{activeRoute.steps.length} Route Steps</span>
            {showDetailedSteps ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showDetailedSteps && (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {activeRoute.steps.map((step, idx) => {
                const stepPano = CAMPUS_LOCATIONS.find(
                  (loc) =>
                    loc.panoramaId &&
                    (step.instruction.toLowerCase().includes(loc.name.toLowerCase()) ||
                      (step.subInstruction &&
                        step.subInstruction.toLowerCase().includes(loc.name.toLowerCase()))),
                );

                return (
                  <div
                    key={step.id}
                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700 text-xs flex items-start gap-2"
                  >
                    <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{step.instruction}</p>
                      {step.subInstruction && (
                        <p className="text-[11px] text-slate-400 mt-0.5">{step.subInstruction}</p>
                      )}
                      {stepPano && (
                        <button
                          type="button"
                          onClick={() => openMap360Tour(stepPano.panoramaId, 'pip')}
                          className="mt-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1"
                        >
                          <Eye className="w-2.5 h-2.5" />
                          <span>View 360° Landmark</span>
                        </button>
                      )}
                    </div>
                    {step.distanceMeters > 0 && (
                      <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                        {formatDistance(step.distanceMeters)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
