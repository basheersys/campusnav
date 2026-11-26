import { create } from 'zustand';
import type { CampusLocation } from '../types/location';
import type { NavigationRoute, RouteStep } from '../types/route';
import type {
  RoutingAlgorithmType,
  RoutePreferenceType,
  RouteResult,
  RouteMetrics,
  RoutingError,
} from '../routing/types';
import { ROUTING_PROFILES } from '../routing/types';
import { navigationRoutingService } from '../routing/NavigationRoutingService';
import { usePreferencesStore } from './preferences-store';
import { voiceGuidance } from '../lib/voice-guidance';
import { CAMPUS_LOCATIONS } from '../data/locations';
import { PANORAMA_DATA } from '../data/panoramas';

export type ActiveAppView = 'map' | 'threed' | 'panorama' | 'emergency';

interface NavigationStore {
  // Navigation View
  activeView: ActiveAppView;
  setActiveView: (view: ActiveAppView) => void;

  // Selected Floor for building views (0 = Ground, 1 = 1st, 2 = 2nd, etc.)
  selectedFloor: number;
  setSelectedFloor: (floor: number) => void;

  // Selected Location for inspection modal
  inspectedLocation: CampusLocation | null;
  setInspectedLocation: (location: CampusLocation | null) => void;

  // Routing state
  originId: string;
  destinationId: string;
  activeRoute: NavigationRoute | null;
  phase3Route: RouteResult | null;
  isNavigating: boolean;
  isAutoPlayingNav: boolean;
  currentStepIndex: number;
  isCalculatingRoute: boolean;
  routeError: RoutingError | null;
  routeMetrics: RouteMetrics | null;

  // Offline simulation
  isOfflineSimulated: boolean;
  setIsOfflineSimulated: (val: boolean) => void;

  // Keyboard Shortcuts Modal
  isShortcutsModalOpen: boolean;
  setShortcutsModalOpen: (val: boolean) => void;

  // Algorithm & Profile Configuration
  selectedAlgorithm: RoutingAlgorithmType;
  selectedProfileId: 'normal' | 'accessible' | 'reduced-mobility' | 'fast';
  routePreference: RoutePreferenceType;
  devMode: boolean;
  comparisonResult: { astar: RouteResult; dijkstra: RouteResult } | null;
  profileComparisonResult: Record<string, RouteResult> | null;
  isComparingAlgorithms: boolean;
  isBenchmarkModalOpen: boolean;
  isPreferencesModalOpen: boolean;

  setOriginId: (id: string) => void;
  setDestinationId: (id: string) => void;
  setSelectedAlgorithm: (algo: RoutingAlgorithmType) => void;
  setSelectedProfileId: (profileId: 'normal' | 'accessible' | 'reduced-mobility' | 'fast') => void;
  setRoutePreference: (pref: RoutePreferenceType) => void;
  setDevMode: (devMode: boolean) => void;
  setBenchmarkModalOpen: (open: boolean) => void;
  setPreferencesModalOpen: (open: boolean) => void;
  setIsAutoPlayingNav: (val: boolean) => void;

  planRoute: (originId?: string, destId?: string) => Promise<void>;
  navigateToLocationDirectly: (destinationId: string, autoStartNav?: boolean) => Promise<void>;
  fallbackToNormalRoute: () => Promise<void>;
  compareCurrentRoute: () => Promise<void>;
  compareAllProfiles: () => Promise<void>;
  startNavigation: () => void;
  stopNavigation: () => void;
  nextStep: () => void;
  prevStep: () => void;
  clearRoute: () => void;

  // Modals & Panels
  isSearchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  isEmergencyModalOpen: boolean;
  setEmergencyModalOpen: (open: boolean) => void;
  isQrScanModalOpen: boolean;
  setQrScanModalOpen: (open: boolean) => void;
  isEvacuationRouteOpen: boolean;
  setEvacuationRouteOpen: (open: boolean) => void;

  // Active Panorama (for 360° virtual tour)
  activePanoramaId: string;
  setActivePanoramaId: (id: string) => void;

  // Embedded Map & Directions 360 Tour State
  isMap360TourOpen: boolean;
  setMap360TourOpen: (open: boolean) => void;
  map360LayoutMode: 'pip' | 'split';
  setMap360LayoutMode: (mode: 'pip' | 'split') => void;
  map360CurrentHeading: number;
  setMap360CurrentHeading: (heading: number) => void;
  openMap360Tour: (panoramaId?: string, layoutMode?: 'pip' | 'split') => void;
  closeMap360Tour: () => void;

  // Bookmarks / Favorites
  favorites: string[]; // array of location IDs
  toggleFavorite: (locationId: string) => void;
  isFavorite: (locationId: string) => boolean;
}

export const useNavigationStore = create<NavigationStore>((set, get) => ({
  activeView: 'map', // Primary focus: 2D Campus Navigation Map & Directions
  setActiveView: (activeView) => set({ activeView }),

  selectedFloor: 0,
  setSelectedFloor: (selectedFloor) => set({ selectedFloor }),

  inspectedLocation: null,
  setInspectedLocation: (inspectedLocation) => set({ inspectedLocation }),

  originId: 'loc-main-gate',
  destinationId: 'loc-cse-block',
  activeRoute: null,
  phase3Route: null,
  isNavigating: false,
  isAutoPlayingNav: true,
  currentStepIndex: 0,
  isCalculatingRoute: false,
  routeError: null,
  routeMetrics: null,

  isOfflineSimulated: false,
  setIsOfflineSimulated: (isOfflineSimulated) => set({ isOfflineSimulated }),

  isShortcutsModalOpen: false,
  setShortcutsModalOpen: (isShortcutsModalOpen) => set({ isShortcutsModalOpen }),

  selectedAlgorithm: 'astar',
  selectedProfileId: 'normal',
  routePreference: 'fastest',
  devMode: false,
  comparisonResult: null,
  profileComparisonResult: null,
  isComparingAlgorithms: false,
  isBenchmarkModalOpen: false,
  isPreferencesModalOpen: false,

  setOriginId: (originId) => set({ originId }),
  setDestinationId: (destinationId) => set({ destinationId }),
  setSelectedAlgorithm: (selectedAlgorithm) => {
    set({ selectedAlgorithm });
    if (get().activeRoute || get().routeError) {
      get().planRoute();
    }
  },
  setSelectedProfileId: (selectedProfileId) => {
    set({ selectedProfileId });
    if (selectedProfileId === 'accessible') {
      usePreferencesStore.getState().setWheelchairAccessibleOnly(true);
    }
    if (get().activeRoute || get().routeError) {
      get().planRoute();
    }
  },
  setRoutePreference: (routePreference) => {
    set({ routePreference });
    if (routePreference === 'accessible') {
      usePreferencesStore.getState().setWheelchairAccessibleOnly(true);
    }
    if (get().activeRoute || get().routeError) {
      get().planRoute();
    }
  },
  setDevMode: (devMode) => set({ devMode }),
  setBenchmarkModalOpen: (isBenchmarkModalOpen) => set({ isBenchmarkModalOpen }),
  setPreferencesModalOpen: (isPreferencesModalOpen) => set({ isPreferencesModalOpen }),
  setIsAutoPlayingNav: (isAutoPlayingNav) => set({ isAutoPlayingNav }),

  planRoute: async (customOriginId?: string, customDestId?: string) => {
    const origin = customOriginId || get().originId;
    const dest = customDestId || get().destinationId;

    if (customOriginId) set({ originId: customOriginId });
    if (customDestId) set({ destinationId: customDestId });

    if (!origin || !dest) return;

    if (origin === dest) {
      set({
        activeRoute: null,
        phase3Route: null,
        routeError: {
          code: 'INVALID_DESTINATION',
          message: 'Origin and destination cannot be identical.',
          retryable: false,
        },
      });
      return;
    }

    set({ isCalculatingRoute: true, routeError: null });

    const prefs = usePreferencesStore.getState();
    const profile = ROUTING_PROFILES[get().selectedProfileId] || ROUTING_PROFILES.normal;

    try {
      const result = await navigationRoutingService.calculateRoute(origin, dest, {
        algorithm: get().selectedAlgorithm,
        profile,
        routePreference: get().routePreference,
        wheelchairAccessibleOnly: prefs.wheelchairAccessibleOnly,
        avoidStairs: prefs.avoidStairs || prefs.wheelchairAccessibleOnly,
        preferElevators: prefs.preferElevators,
        preferRamps: prefs.preferRamps,
        avoidSteepPaths: prefs.avoidSteepPaths,
        maxSteepnessThreshold: prefs.maxSteepnessThreshold,
        walkingSpeedMetersPerSecond: prefs.walkingSpeedMetersPerSecond,
        audioAssistance: prefs.voiceGuidance,
      });

      if (!result.success || result.error) {
        set({
          isCalculatingRoute: false,
          activeRoute: null,
          phase3Route: null,
          routeMetrics: null,
          routeError: result.error || {
            code: 'NO_PATH',
            message: 'Unable to find an accessible path between these locations.',
            retryable: true,
            canFallbackToNormal: prefs.wheelchairAccessibleOnly,
          },
        });
        return;
      }

      // Convert to legacy structure for backward compatibility
      const legacySteps: RouteStep[] = result.navigationSteps.map((step) => ({
        id: step.id,
        instruction: step.instruction,
        subInstruction: step.subInstruction,
        distanceMeters: step.distanceMeters,
        durationSeconds: step.durationSeconds,
        movementType: step.movementType,
        isAccessible: step.isAccessible,
        floorLevel: step.floorLevel,
        spokenCue: step.spokenCue,
      }));

      const legacyRoute: NavigationRoute = {
        id: result.id,
        originId: result.originId,
        originName: result.originName,
        destinationId: result.destinationId,
        destinationName: result.destinationName,
        totalDistanceMeters: result.distanceMeters,
        estimatedDurationMinutes: result.estimatedDurationMinutes,
        steps: legacySteps,
        isWheelchairAccessible: result.isWheelchairAccessible,
        hasElevators: result.hasElevators,
        hasRamps: result.hasRamps,
        hasStairs: result.hasStairs,
        pathPoints: result.pathPoints,
        warnings: result.warnings,
      };

      set({
        activeRoute: legacyRoute,
        phase3Route: result,
        routeMetrics: result.metrics,
        isCalculatingRoute: false,
        routeError: null,
        currentStepIndex: 0,
      });
    } catch (err: unknown) {
      const errorObj = err as Error;
      set({
        isCalculatingRoute: false,
        routeError: {
          code: 'UNKNOWN_ERROR',
          message: errorObj.message || 'Route calculation encountered an error.',
          retryable: true,
        },
      });
    }
  },

  navigateToLocationDirectly: async (destinationId: string, autoStartNav = true) => {
    const origin = get().originId;

    set({
      originId: origin,
      destinationId,
      activeView: 'map',
      inspectedLocation: null,
      isSearchModalOpen: false,
    });

    await get().planRoute(origin, destinationId);

    if (autoStartNav && get().activeRoute) {
      get().startNavigation();
    }
  },

  fallbackToNormalRoute: async () => {
    usePreferencesStore.getState().setWheelchairAccessibleOnly(false);
    usePreferencesStore.getState().setAvoidStairs(false);
    set({
      selectedProfileId: 'normal',
      routePreference: 'fastest',
    });
    await get().planRoute();
  },

  compareCurrentRoute: async () => {
    const origin = get().originId;
    const dest = get().destinationId;
    const prefs = usePreferencesStore.getState();
    const profile = ROUTING_PROFILES[get().selectedProfileId] || ROUTING_PROFILES.normal;

    set({ isComparingAlgorithms: true });

    try {
      const res = await navigationRoutingService.compareAlgorithms(origin, dest, {
        profile,
        wheelchairAccessibleOnly: prefs.wheelchairAccessibleOnly,
        preferElevators: prefs.preferElevators,
      });
      set({ comparisonResult: res, isComparingAlgorithms: false });
    } catch {
      set({ isComparingAlgorithms: false });
    }
  },

  compareAllProfiles: async () => {
    const origin = get().originId;
    const dest = get().destinationId;
    const algo = get().selectedAlgorithm;

    try {
      const res = await navigationRoutingService.compareProfiles(origin, dest, algo);
      set({ profileComparisonResult: res });
    } catch (e) {
      console.warn('Profile comparison failed:', e);
    }
  },

  startNavigation: () => {
    const route = get().activeRoute;
    if (!route || route.steps.length === 0) return;

    // Pick the most appropriate 360 panorama scene:
    // 1) Route origin location panorama
    // 2) First route step mentioning a covered campus landmark
    // 3) Route destination panorama
    // 4) Fallback to currently selected panorama or library atrium
    const originLoc = CAMPUS_LOCATIONS.find((l) => l.id === route.originId);
    const destLoc = CAMPUS_LOCATIONS.find((l) => l.id === route.destinationId);

    const firstStep = route.steps[0];
    const firstStepPano = CAMPUS_LOCATIONS.find(
      (loc) =>
        loc.panoramaId &&
        PANORAMA_DATA[loc.panoramaId] &&
        (firstStep.instruction.toLowerCase().includes(loc.name.toLowerCase()) ||
          (firstStep.subInstruction &&
            firstStep.subInstruction.toLowerCase().includes(loc.name.toLowerCase())))
    );

    let targetPano = originLoc?.panoramaId && PANORAMA_DATA[originLoc.panoramaId]
      ? originLoc.panoramaId
      : firstStepPano?.panoramaId && PANORAMA_DATA[firstStepPano.panoramaId]
        ? firstStepPano.panoramaId
        : destLoc?.panoramaId && PANORAMA_DATA[destLoc.panoramaId]
          ? destLoc.panoramaId
          : get().activePanoramaId || 'pano-main-gate';

    if (PANORAMA_DATA[targetPano]) {
      set({ activePanoramaId: targetPano });
    }

    // Enter navigation and go directly to 360 tour view
    set({
      isNavigating: true,
      isAutoPlayingNav: true,
      currentStepIndex: 0,
      activeView: 'panorama',
    });

    const prefs = usePreferencesStore.getState();
    if (prefs.voiceGuidance) {
      voiceGuidance.speak(`Starting navigation to ${route.destinationName}. Entering 360 Virtual Tour. ${firstStep.spokenCue}`);
    }
  },

  stopNavigation: () => {
    voiceGuidance.cancel();
    set({ isNavigating: false, isAutoPlayingNav: false });
  },

  nextStep: () => {
    const { activeRoute, currentStepIndex } = get();
    if (!activeRoute) return;

    if (currentStepIndex < activeRoute.steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      const step = activeRoute.steps[nextIdx];

      // Auto-transition 360 panorama if this step reaches a covered campus landmark
      const stepPano = CAMPUS_LOCATIONS.find(
        (loc) =>
          loc.panoramaId &&
          PANORAMA_DATA[loc.panoramaId] &&
          (step.instruction.toLowerCase().includes(loc.name.toLowerCase()) ||
            (step.subInstruction &&
              step.subInstruction.toLowerCase().includes(loc.name.toLowerCase())))
      ) || (nextIdx === activeRoute.steps.length - 1
        ? CAMPUS_LOCATIONS.find((l) => l.id === activeRoute.destinationId && l.panoramaId && PANORAMA_DATA[l.panoramaId])
        : null);

      if (stepPano?.panoramaId && PANORAMA_DATA[stepPano.panoramaId]) {
        set({ activePanoramaId: stepPano.panoramaId });
      }

      set({ currentStepIndex: nextIdx });

      const prefs = usePreferencesStore.getState();
      if (prefs.voiceGuidance) {
        voiceGuidance.speak(step.spokenCue);
      }
    } else {
      get().stopNavigation();
    }
  },

  prevStep: () => {
    const { activeRoute, currentStepIndex } = get();
    if (!activeRoute) return;

    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      const step = activeRoute.steps[prevIdx];

      const stepPano = CAMPUS_LOCATIONS.find(
        (loc) =>
          loc.panoramaId &&
          PANORAMA_DATA[loc.panoramaId] &&
          (step.instruction.toLowerCase().includes(loc.name.toLowerCase()) ||
            (step.subInstruction &&
              step.subInstruction.toLowerCase().includes(loc.name.toLowerCase())))
      ) || (prevIdx === 0
        ? CAMPUS_LOCATIONS.find((l) => l.id === activeRoute.originId && l.panoramaId && PANORAMA_DATA[l.panoramaId])
        : null);

      if (stepPano?.panoramaId && PANORAMA_DATA[stepPano.panoramaId]) {
        set({ activePanoramaId: stepPano.panoramaId });
      }

      set({ currentStepIndex: prevIdx });

      const prefs = usePreferencesStore.getState();
      if (prefs.voiceGuidance) {
        voiceGuidance.speak(step.spokenCue);
      }
    }
  },

  clearRoute: () => {
    voiceGuidance.cancel();
    navigationRoutingService.cancelCurrentCalculation();
    set({
      activeRoute: null,
      phase3Route: null,
      routeMetrics: null,
      comparisonResult: null,
      profileComparisonResult: null,
      routeError: null,
      isNavigating: false,
      isAutoPlayingNav: false,
      currentStepIndex: 0,
    });
  },

  isSearchModalOpen: false,
  setSearchModalOpen: (isSearchModalOpen) => set({ isSearchModalOpen }),

  isSettingsModalOpen: false,
  setSettingsModalOpen: (isSettingsModalOpen) => set({ isSettingsModalOpen }),

  isEmergencyModalOpen: false,
  setEmergencyModalOpen: (isEmergencyModalOpen) => set({ isEmergencyModalOpen }),

  isQrScanModalOpen: false,
  setQrScanModalOpen: (isQrScanModalOpen) => set({ isQrScanModalOpen }),

  isEvacuationRouteOpen: false,
  setEvacuationRouteOpen: (isEvacuationRouteOpen) => set({ isEvacuationRouteOpen }),

  activePanoramaId: 'pano-library-atrium',
  setActivePanoramaId: (activePanoramaId) => set({ activePanoramaId }),

  isMap360TourOpen: false,
  setMap360TourOpen: (isMap360TourOpen) => set({ isMap360TourOpen }),
  map360LayoutMode: 'pip',
  setMap360LayoutMode: (map360LayoutMode) => set({ map360LayoutMode }),
  map360CurrentHeading: 45,
  setMap360CurrentHeading: (map360CurrentHeading) => set({ map360CurrentHeading }),
  openMap360Tour: (panoramaId, layoutMode) => {
    set((state) => ({
      isMap360TourOpen: true,
      activeView: 'map',
      activePanoramaId: panoramaId || state.activePanoramaId,
      map360LayoutMode: layoutMode || state.map360LayoutMode,
    }));
  },
  closeMap360Tour: () => set({ isMap360TourOpen: false }),

  favorites: ['loc-central-library', 'loc-central-cafeteria', 'loc-cse-block'],
  toggleFavorite: (locationId) => {
    const current = get().favorites;
    const exists = current.includes(locationId);
    const updated = exists ? current.filter((id) => id !== locationId) : [...current, locationId];
    set({ favorites: updated });
    try {
      localStorage.setItem('campusnav_favorites', JSON.stringify(updated));
    } catch {}
  },
  isFavorite: (locationId) => get().favorites.includes(locationId),
}));
