import type { RoutePreferenceType } from '../routing/types';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserPreferences {
  theme: ThemeMode;
  highContrast: boolean;
  reducedMotion: boolean;
  wheelchairAccessibleOnly: boolean;
  preferElevators: boolean;
  preferRamps: boolean;
  avoidStairs: boolean;
  avoidSteepPaths: boolean;
  maxSteepnessThreshold: number;
  walkingSpeedMetersPerSecond: number;
  routePreference: RoutePreferenceType;
  showAccessibilityDebugOverlay: boolean;
  voiceGuidance: boolean;
  distanceUnit: 'meters' | 'feet';
  language: 'en' | 'es' | 'hi' | 'te';
  autoAdvanceNavigation: boolean;
  autoStartDirections: boolean;
}
