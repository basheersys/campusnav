import { create } from 'zustand';
import type { UserPreferences, ThemeMode } from '../types/preferences';
import type { RoutePreferenceType } from '../routing/types';
import { voiceGuidance } from '../lib/voice-guidance';

interface PreferencesStore extends UserPreferences {
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setHighContrast: (highContrast: boolean) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setWheelchairAccessibleOnly: (enabled: boolean) => void;
  setPreferElevators: (enabled: boolean) => void;
  setPreferRamps: (enabled: boolean) => void;
  setAvoidStairs: (enabled: boolean) => void;
  setAvoidSteepPaths: (enabled: boolean) => void;
  setMaxSteepnessThreshold: (val: number) => void;
  setWalkingSpeed: (speed: number) => void;
  setRoutePreference: (pref: RoutePreferenceType) => void;
  setShowAccessibilityDebugOverlay: (show: boolean) => void;
  setVoiceGuidance: (enabled: boolean) => void;
  setDistanceUnit: (unit: 'meters' | 'feet') => void;
  setAutoAdvanceNavigation: (enabled: boolean) => void;
  setAutoStartDirections: (enabled: boolean) => void;
  toggleWheelchairMode: () => void;
  resetPreferences: () => void;
  hydrate: () => void;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  highContrast: false,
  reducedMotion: false,
  wheelchairAccessibleOnly: false,
  preferElevators: true,
  preferRamps: true,
  avoidStairs: false,
  avoidSteepPaths: false,
  maxSteepnessThreshold: 15,
  walkingSpeedMetersPerSecond: 1.4,
  routePreference: 'fastest',
  showAccessibilityDebugOverlay: false,
  voiceGuidance: true,
  distanceUnit: 'meters',
  language: 'en',
  autoAdvanceNavigation: true, // Automated turn-by-turn progression by default
  autoStartDirections: true, // Automated navigation start on click by default
};

export const usePreferencesStore = create<PreferencesStore>((set, get) => ({
  ...DEFAULT_PREFERENCES,

  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('campusnav_theme', theme);
        const root = document.documentElement;
        const isDark =
          theme === 'dark' ||
          (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        if (isDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      } catch {}
    }
  },

  toggleTheme: () => {
    const current = get().theme;
    const nextTheme: ThemeMode = current === 'dark' ? 'light' : 'dark';
    get().setTheme(nextTheme);
  },

  setHighContrast: (highContrast) => {
    set({ highContrast });
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('campusnav_high_contrast', String(highContrast));
        if (highContrast) {
          document.documentElement.classList.add('high-contrast');
        } else {
          document.documentElement.classList.remove('high-contrast');
        }
      } catch {}
    }
  },

  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion });
    try {
      localStorage.setItem('campusnav_reduced_motion', String(reducedMotion));
    } catch {}
  },

  setWheelchairAccessibleOnly: (wheelchairAccessibleOnly) => {
    set({
      wheelchairAccessibleOnly,
      avoidStairs: wheelchairAccessibleOnly ? true : get().avoidStairs,
      preferRamps: wheelchairAccessibleOnly ? true : get().preferRamps,
      preferElevators: wheelchairAccessibleOnly ? true : get().preferElevators,
    });
    try {
      localStorage.setItem('campusnav_wheelchair_only', String(wheelchairAccessibleOnly));
    } catch {}
  },

  setPreferElevators: (preferElevators) => {
    set({ preferElevators });
    try {
      localStorage.setItem('campusnav_prefer_elevators', String(preferElevators));
    } catch {}
  },

  setPreferRamps: (preferRamps) => {
    set({ preferRamps });
    try {
      localStorage.setItem('campusnav_prefer_ramps', String(preferRamps));
    } catch {}
  },

  setAvoidStairs: (avoidStairs) => {
    set({ avoidStairs });
    try {
      localStorage.setItem('campusnav_avoid_stairs', String(avoidStairs));
    } catch {}
  },

  setAvoidSteepPaths: (avoidSteepPaths) => {
    set({ avoidSteepPaths });
    try {
      localStorage.setItem('campusnav_avoid_steep', String(avoidSteepPaths));
    } catch {}
  },

  setMaxSteepnessThreshold: (maxSteepnessThreshold) => {
    set({ maxSteepnessThreshold });
    try {
      localStorage.setItem('campusnav_max_steepness', String(maxSteepnessThreshold));
    } catch {}
  },

  setWalkingSpeed: (walkingSpeedMetersPerSecond) => {
    set({ walkingSpeedMetersPerSecond });
    try {
      localStorage.setItem('campusnav_walking_speed', String(walkingSpeedMetersPerSecond));
    } catch {}
  },

  setRoutePreference: (routePreference) => {
    set({ routePreference });
    if (routePreference === 'accessible') {
      set({ wheelchairAccessibleOnly: true, avoidStairs: true });
    }
    try {
      localStorage.setItem('campusnav_route_preference', routePreference);
    } catch {}
  },

  setShowAccessibilityDebugOverlay: (showAccessibilityDebugOverlay) => {
    set({ showAccessibilityDebugOverlay });
  },

  setVoiceGuidance: (voiceGuidanceEnabled) => {
    set({ voiceGuidance: voiceGuidanceEnabled });
    voiceGuidance.setEnabled(voiceGuidanceEnabled);
    try {
      localStorage.setItem('campusnav_voice_guidance', String(voiceGuidanceEnabled));
    } catch {}
  },

  setDistanceUnit: (distanceUnit) => {
    set({ distanceUnit });
    try {
      localStorage.setItem('campusnav_distance_unit', distanceUnit);
    } catch {}
  },

  setAutoAdvanceNavigation: (autoAdvanceNavigation) => {
    set({ autoAdvanceNavigation });
    try {
      localStorage.setItem('campusnav_auto_advance', String(autoAdvanceNavigation));
    } catch {}
  },

  setAutoStartDirections: (autoStartDirections) => {
    set({ autoStartDirections });
    try {
      localStorage.setItem('campusnav_auto_start', String(autoStartDirections));
    } catch {}
  },

  toggleWheelchairMode: () => {
    const current = get().wheelchairAccessibleOnly;
    get().setWheelchairAccessibleOnly(!current);
  },

  resetPreferences: () => {
    set({
      ...DEFAULT_PREFERENCES,
      theme: get().theme, // Preserve visual theme
    });
    try {
      localStorage.removeItem('campusnav_wheelchair_only');
      localStorage.removeItem('campusnav_prefer_elevators');
      localStorage.removeItem('campusnav_prefer_ramps');
      localStorage.removeItem('campusnav_avoid_stairs');
      localStorage.removeItem('campusnav_avoid_steep');
      localStorage.removeItem('campusnav_route_preference');
      localStorage.removeItem('campusnav_max_steepness');
      localStorage.removeItem('campusnav_walking_speed');
      localStorage.removeItem('campusnav_auto_advance');
      localStorage.removeItem('campusnav_auto_start');
    } catch {}
  },

  hydrate: () => {
    if (typeof window === 'undefined') return;
    try {
      const savedTheme = localStorage.getItem('campusnav_theme') as ThemeMode | null;
      get().setTheme(savedTheme || 'light');
      const savedContrast = localStorage.getItem('campusnav_high_contrast') === 'true';
      if (savedContrast) {
        get().setHighContrast(true);
      }
      const savedWheelchair = localStorage.getItem('campusnav_wheelchair_only') === 'true';
      if (savedWheelchair) {
        set({ wheelchairAccessibleOnly: true, avoidStairs: true });
      }
      const savedStairs = localStorage.getItem('campusnav_avoid_stairs') === 'true';
      if (savedStairs) {
        set({ avoidStairs: true });
      }
      const savedPref = localStorage.getItem('campusnav_route_preference') as RoutePreferenceType | null;
      if (savedPref) {
        set({ routePreference: savedPref });
      }
      const savedSpeed = localStorage.getItem('campusnav_walking_speed');
      if (savedSpeed) {
        set({ walkingSpeedMetersPerSecond: parseFloat(savedSpeed) });
      }
      const savedVoice = localStorage.getItem('campusnav_voice_guidance');
      if (savedVoice !== null) {
        get().setVoiceGuidance(savedVoice === 'true');
      }
      const savedUnit = localStorage.getItem('campusnav_distance_unit') as 'meters' | 'feet' | null;
      if (savedUnit) {
        set({ distanceUnit: savedUnit });
      }
      const savedAutoAdvance = localStorage.getItem('campusnav_auto_advance');
      if (savedAutoAdvance !== null) {
        set({ autoAdvanceNavigation: savedAutoAdvance === 'true' });
      }
      const savedAutoStart = localStorage.getItem('campusnav_auto_start');
      if (savedAutoStart !== null) {
        set({ autoStartDirections: savedAutoStart === 'true' });
      }
    } catch {}
  },
}));
