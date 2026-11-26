import React from 'react';
import {
  X,
  Settings,
  Sun,
  Moon,
  Monitor,
  Eye,
  Accessibility,
  Volume2,
  Gauge,
  RotateCcw,
} from 'lucide-react';
import { usePreferencesStore } from '../../stores/preferences-store';
import { useNavigationStore } from '../../stores/navigation-store';

export function SettingsModal() {
  const { isSettingsModalOpen, setSettingsModalOpen } = useNavigationStore();
  const {
    theme,
    setTheme,
    highContrast,
    setHighContrast,
    reducedMotion,
    setReducedMotion,
    wheelchairAccessibleOnly,
    setWheelchairAccessibleOnly,
    preferElevators,
    setPreferElevators,
    voiceGuidance,
    setVoiceGuidance,
    distanceUnit,
    setDistanceUnit,
  } = usePreferencesStore();

  if (!isSettingsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Wayfinding & Accessibility Preferences
              </h3>
              <p className="text-[11px] text-slate-500">
                Personalize routing parameters and interface ergonomics
              </p>
            </div>
          </div>

          <button
            onClick={() => setSettingsModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Appearance Theme */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
              Color Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  theme === 'light'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Sun className="w-4 h-4" /> Light
              </button>

              <button
                onClick={() => setTheme('dark')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  theme === 'dark'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark
              </button>

              <button
                onClick={() => setTheme('system')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  theme === 'system'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Monitor className="w-4 h-4" /> System
              </button>
            </div>
          </div>

          {/* High Contrast & Low Vision */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-600" /> High-Contrast Display
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Enhanced line weights and bold typography for low vision.
              </p>
            </div>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 cursor-pointer"
            />
          </div>

          {/* Accessibility Routing */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              Mobility & Wayfinding Parameters
            </label>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Accessibility className="w-4 h-4 text-blue-600" /> Wheelchair Mode (Zero Stairs)
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Filters routes strictly to certified ramps (&lt; 5% grade) and elevators.
                </p>
              </div>
              <input
                type="checkbox"
                checked={wheelchairAccessibleOnly}
                onChange={(e) => setWheelchairAccessibleOnly(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Prioritize Elevators over Walkways
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Prefers vertical elevator shafts when moving between building floors.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferElevators}
                onChange={(e) => setPreferElevators(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-indigo-600" /> Spoken Turn-by-Turn Voice Guidance
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Synthesizes spoken audio directions using browser speech engine.
                </p>
              </div>
              <input
                type="checkbox"
                checked={voiceGuidance}
                onChange={(e) => setVoiceGuidance(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Units */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
              Distance Units
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDistanceUnit('meters')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  distanceUnit === 'meters'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Metric (Meters)
              </button>
              <button
                onClick={() => setDistanceUnit('feet')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  distanceUnit === 'feet'
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Imperial (Feet)
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
