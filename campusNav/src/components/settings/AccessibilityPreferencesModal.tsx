import React from 'react';
import {
  X,
  Accessibility,
  Sliders,
  RotateCcw,
  Zap,
  Check,
  Shield,
  Gauge,
  HelpCircle,
  Footprints,
  Layers,
} from 'lucide-react';
import { usePreferencesStore } from '../../stores/preferences-store';
import { useNavigationStore } from '../../stores/navigation-store';
import { ROUTING_PROFILES, type RoutePreferenceType } from '../../routing/types';

export function AccessibilityPreferencesModal() {
  const { isPreferencesModalOpen, setPreferencesModalOpen, selectedProfileId, setSelectedProfileId } =
    useNavigationStore();

  const {
    wheelchairAccessibleOnly,
    setWheelchairAccessibleOnly,
    avoidStairs,
    setAvoidStairs,
    preferElevators,
    setPreferElevators,
    preferRamps,
    setPreferRamps,
    avoidSteepPaths,
    setAvoidSteepPaths,
    maxSteepnessThreshold,
    setMaxSteepnessThreshold,
    walkingSpeedMetersPerSecond,
    setWalkingSpeed,
    routePreference,
    setRoutePreference,
    showAccessibilityDebugOverlay,
    setShowAccessibilityDebugOverlay,
    autoAdvanceNavigation,
    setAutoAdvanceNavigation,
    autoStartDirections,
    setAutoStartDirections,
    resetPreferences,
  } = usePreferencesStore();

  if (!isPreferencesModalOpen) return null;

  const currentProfile = ROUTING_PROFILES[selectedProfileId] || ROUTING_PROFILES.normal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-prefs-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full max-h-[90vh] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Accessibility className="w-5 h-5" />
            </div>
            <div>
              <h2 id="accessibility-prefs-title" className="text-base font-bold text-slate-900 dark:text-white">
                Accessibility & Routing Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize pathfinding constraints, steepness tolerances, and mobility profiles
              </p>
            </div>
          </div>

          <button
            id="btn-close-accessibility-prefs"
            onClick={() => setPreferencesModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Preset Profile Cards */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
              Mobility Profile Preset
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {Object.values(ROUTING_PROFILES).map((p) => {
                const isSelected = selectedProfileId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProfileId(p.id as any);
                      setAvoidStairs(p.avoidStairs);
                      setPreferElevators(p.preferElevators);
                      setPreferRamps(p.preferRamps);
                      setAvoidSteepPaths(p.avoidSteepPaths);
                      setMaxSteepnessThreshold(p.maxSteepness ?? 15);
                      setWalkingSpeed(p.walkingSpeedMetersPerSecond);
                      if (p.id === 'accessible') {
                        setWheelchairAccessibleOnly(true);
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/60 border-indigo-500 dark:border-indigo-400 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">{p.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hard vs Soft Constraints */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Navigation Constraints
            </label>

            {/* Avoid Stairs Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">Strictly Avoid Stairs</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Excludes all staircases from calculation. Requires ramps or elevators.
                </div>
              </div>
              <input
                id="toggle-avoid-stairs"
                type="checkbox"
                checked={avoidStairs || wheelchairAccessibleOnly}
                onChange={(e) => setAvoidStairs(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
            </div>

            {/* Prefer Ramps Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">Prefer Accessible Ramps</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Prioritizes low-grade slopes with tactile handrails over mixed pathways.
                </div>
              </div>
              <input
                id="toggle-prefer-ramps"
                type="checkbox"
                checked={preferRamps}
                onChange={(e) => setPreferRamps(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
            </div>

            {/* Prefer Elevators Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">Prefer Elevators for Multi-Floor</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Weights elevator transitions higher when changing floors.
                </div>
              </div>
              <input
                id="toggle-prefer-elevators"
                type="checkbox"
                checked={preferElevators}
                onChange={(e) => setPreferElevators(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
            </div>

            {/* Avoid Steep Paths */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">Avoid Steep Inclines</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Penalizes pathways exceeding maximum slope grade.
                </div>
              </div>
              <input
                id="toggle-avoid-steep"
                type="checkbox"
                checked={avoidSteepPaths}
                onChange={(e) => setAvoidSteepPaths(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
            </div>
          </div>

          {/* Physical Sliders */}
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Mobility Calibration
            </label>

            {/* Walking Speed Slider */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Footprints className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Walking Speed (m/s)
                </span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {walkingSpeedMetersPerSecond.toFixed(1)} m/s ({Math.round(walkingSpeedMetersPerSecond * 3.6 * 10) / 10} km/h)
                </span>
              </div>
              <input
                id="slider-walking-speed"
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={walkingSpeedMetersPerSecond}
                onChange={(e) => setWalkingSpeed(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Max Incline Steepness Threshold */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Max Slope Incline Threshold (%)
                </span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {maxSteepnessThreshold}% grade
                </span>
              </div>
              <input
                id="slider-max-steepness"
                type="range"
                min="5"
                max="30"
                step="1"
                value={maxSteepnessThreshold}
                onChange={(e) => setMaxSteepnessThreshold(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Automated Navigation & Interaction (Default Enabled) */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Interaction & Automated Navigation
            </label>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Auto-Advance Turn-by-Turn Navigation</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically progresses through waypoints and voice cues without requiring manual button taps.
                </div>
              </div>
              <input
                id="toggle-auto-advance"
                type="checkbox"
                checked={autoAdvanceNavigation}
                onChange={(e) => setAutoAdvanceNavigation(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div>
                <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Instant Navigation Launch</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically begins live step-by-step guidance immediately upon selecting a destination or facility.
                </div>
              </div>
              <input
                id="toggle-auto-start"
                type="checkbox"
                checked={autoStartDirections}
                onChange={(e) => setAutoStartDirections(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
            </div>
          </div>

          {/* Map Debug Overlay */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
            <div>
              <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Show Accessibility Path Overlays on Map</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Shows ramp and lift labels and highlights tactile paving on the campus map.
              </div>
            </div>
            <input
              id="toggle-debug-overlay"
              type="checkbox"
              checked={showAccessibilityDebugOverlay}
              onChange={(e) => setShowAccessibilityDebugOverlay(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
          <button
            id="btn-reset-accessibility-prefs"
            onClick={resetPreferences}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>

          <button
            id="btn-apply-accessibility-prefs"
            onClick={() => setPreferencesModalOpen(false)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-colors"
          >
            Apply Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
