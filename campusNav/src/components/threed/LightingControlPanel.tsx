import React, { useState } from 'react';
import {
  Sun,
  Sunset,
  Moon,
  Cloud,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Lightbulb,
  Trees,
  Layers,
  ChevronDown,
  Sparkles,
  Compass,
} from 'lucide-react';
import type { LightingConfig, TimeOfDay, GroundTextureMode } from './types';
import { LIGHTING_PRESETS } from './lighting-engine';

interface LightingControlPanelProps {
  config: LightingConfig;
  onChangeConfig: (updater: (prev: LightingConfig) => LightingConfig) => void;
  rotation: number;
}

export function LightingControlPanel({
  config,
  onChangeConfig,
  rotation,
}: LightingControlPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleTimeOfDayChange = (time: TimeOfDay) => {
    const preset = LIGHTING_PRESETS[time];
    onChangeConfig((prev) => ({
      ...prev,
      timeOfDay: time,
      sunAzimuth: preset.sunAzimuth,
      sunElevation: preset.sunElevation,
      aoIntensity: preset.aoIntensity,
      aoRadius: preset.aoRadius,
      shadowSoftness: preset.shadowSoftness,
    }));
  };

  return (
    <div className="relative">
      {/* Primary Toolbar Group */}
      <div className="flex items-center gap-1.5 bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-md text-xs">
        {/* Time-of-Day Quick Presets */}
        <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-700 pr-1.5 mr-0.5">
          <button
            onClick={() => handleTimeOfDayChange('day')}
            className={`p-1.5 rounded-lg transition-colors ${
              config.timeOfDay === 'day'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Midday Clear Sunlight"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleTimeOfDayChange('sunset')}
            className={`p-1.5 rounded-lg transition-colors ${
              config.timeOfDay === 'sunset'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Golden Hour Sunset"
          >
            <Sunset className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleTimeOfDayChange('night')}
            className={`p-1.5 rounded-lg transition-colors ${
              config.timeOfDay === 'night'
                ? 'bg-indigo-900 text-indigo-200 border border-indigo-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Cyber Twilight / Night Spotlights"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleTimeOfDayChange('fog')}
            className={`p-1.5 rounded-lg transition-colors ${
              config.timeOfDay === 'fog'
                ? 'bg-slate-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Morning Mist / Overcast"
          >
            <Cloud className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ambient Occlusion Quick Badge */}
        <button
          onClick={() =>
            onChangeConfig((prev) => ({
              ...prev,
              aoEnabled: !prev.aoEnabled,
            }))
          }
          className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
            config.aoEnabled
              ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
              : 'text-slate-400 dark:text-slate-500 line-through'
          }`}
          title="Toggle Ground & Crevice Ambient Occlusion (AO)"
        >
          <span className="text-[10px] uppercase tracking-wider font-extrabold">AO</span>
          <span className="text-[9px] font-mono">
            {config.aoEnabled ? `${Math.round(config.aoIntensity * 100)}%` : 'OFF'}
          </span>
        </button>

        {/* Ground Texture Mode Quick Badge */}
        <button
          onClick={() => {
            const modes: GroundTextureMode[] = ['realistic', 'architectural', 'blueprint'];
            const nextIdx = (modes.indexOf(config.groundTextureMode) + 1) % modes.length;
            onChangeConfig((prev) => ({
              ...prev,
              groundTextureMode: modes[nextIdx],
            }));
          }}
          className="px-2 py-1 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 capitalize"
          title="Switch Ground Plane Texture Mode"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          <span className="hidden sm:inline">{config.groundTextureMode}</span>
        </button>

        {/* Advanced Lighting & AO Settings Popover Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors ${
            isOpen
              ? 'bg-indigo-600 text-white'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Open Refined Lighting & AO Configuration"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Lighting & AO</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Expanded Advanced Lighting & AO Control Drawer */}
      {isOpen && (
        <div className="absolute top-11 left-0 z-40 w-80 sm:w-96 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-2xl text-slate-900 dark:text-white flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-xs font-black uppercase tracking-wider">
                Visual Fidelity Engine
              </h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[10px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700"
            >
              Close
            </button>
          </div>

          {/* Section 1: Ambient Occlusion (AO) */}
          <div className="flex flex-col gap-2.5 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Ambient Occlusion (AO)
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                  Contact & Crevice
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.aoEnabled}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      aoEnabled: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-slate-300 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>

            {config.aoEnabled && (
              <>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>AO Intensity</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {Math.round(config.aoIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={config.aoIntensity}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        aoIntensity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Contact Radius</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {config.aoRadius}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="28"
                    step="2"
                    value={config.aoRadius}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        aoRadius: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </div>

                {/* AO Debug Mode Toggle */}
                <button
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      aoDebugMode: !prev.aoDebugMode,
                    }))
                  }
                  className={`mt-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-between border transition-all ${
                    config.aoDebugMode
                      ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {config.aoDebugMode ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>Inspect Pure AO Grayscale Pass</span>
                  </span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-black/20">
                    {config.aoDebugMode ? 'ACTIVE' : 'OFF'}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Section 2: Directional Lighting & Sun Angle */}
          <div className="flex flex-col gap-2.5 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Directional Sun & Shadows
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.castShadows}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      castShadows: e.target.checked,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-slate-300 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>

            {config.castShadows && (
              <>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Sun Azimuth Angle</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {config.sunAzimuth}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="5"
                    value={config.sunAzimuth}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        sunAzimuth: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Sun Elevation (Altitude)</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {config.sunElevation}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="80"
                    step="5"
                    value={config.sunElevation}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        sunElevation: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Shadow Softness (Penumbra)</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {config.shadowSoftness}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={config.shadowSoftness}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        shadowSoftness: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </div>
              </>
            )}
          </div>

          {/* Section 3: Ground Plane Texture & Materials */}
          <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Ground Plane Material
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {(
                [
                  { id: 'realistic', label: 'Realistic Turf' },
                  { id: 'architectural', label: 'Paved Stone' },
                  { id: 'blueprint', label: 'CAD Blueprint' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      groundTextureMode: m.id,
                    }))
                  }
                  className={`py-1.5 px-2 rounded-lg font-bold text-[11px] border transition-all ${
                    config.groundTextureMode === m.id
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 4: Secondary Props & Lighting Features */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  showStreetLamps: !prev.showStreetLamps,
                }))
              }
              className={`p-2 rounded-xl border font-bold flex items-center gap-2 transition-all ${
                config.showStreetLamps
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Street Lamps</span>
            </button>

            <button
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  showTreesAndProps: !prev.showTreesAndProps,
                }))
              }
              className={`p-2 rounded-xl border font-bold flex items-center gap-2 transition-all ${
                config.showTreesAndProps
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              <Trees className="w-4 h-4 text-emerald-500" />
              <span>Trees & Flora</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
