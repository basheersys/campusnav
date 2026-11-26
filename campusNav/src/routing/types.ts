/**
 * CampusNav Phase 4 Routing Engine Types and Interfaces
 * Accessibility-Aware & Preference-Based Navigation
 */
import type { TurnType } from '../geo/bearing';
import type { NavigationEdge } from '../graph/NavigationGraph';

export type { NavigationEdge };

export type RoutingAlgorithmType = 'astar' | 'dijkstra';

export type RoutePreferenceType = 'fastest' | 'shortest' | 'accessible';

export type EdgeType =
  | 'walkway'
  | 'corridor'
  | 'stairs'
  | 'ramp'
  | 'elevator'
  | 'entrance'
  | 'road-crossing'
  | 'footpath'
  | 'unknown';

export type SurfaceType =
  | 'paved'
  | 'concrete'
  | 'tile'
  | 'gravel'
  | 'grass'
  | 'unknown';

export interface AccessibilityAttributes {
  wheelchairAccessible: boolean;
  hasStairs: boolean;
  hasRamp: boolean;
  hasElevator: boolean;
  steepness?: number; // 0–100 scale (0 = flat, 100 = extremely steep)
  surface?: SurfaceType;
  isVerified?: boolean;
  tactilePaving?: boolean;
  handrails?: boolean;
  doorType?: 'automatic' | 'manual' | 'revolving' | 'standard';
}

export interface RoutingProfile {
  id: string;
  name: string;
  description?: string;
  walkingSpeedMetersPerSecond: number; // e.g. 1.4 m/s normal, 1.1 m/s accessible, 1.8 m/s brisk
  avoidStairs: boolean;
  preferRamps: boolean;
  preferElevators: boolean;
  avoidSteepPaths: boolean;
  allowAccessibleEdgesOnly: boolean;
  maxSteepness?: number; // threshold 0-100 (e.g. 15)
}

export interface RoutePreferences {
  profile: RoutingProfile;
  routePreference: RoutePreferenceType;
  avoidStairs: boolean;
  preferRamps: boolean;
  preferElevators: boolean;
  avoidSteepPaths: boolean;
  maxSteepnessThreshold?: number;
  walkingSpeedMetersPerSecond?: number;
}

export const ROUTING_PROFILES: Record<string, RoutingProfile> = {
  normal: {
    id: 'normal',
    name: 'Standard Route',
    description: 'Direct paths using walkways, stairs, and elevators at average walking pace.',
    walkingSpeedMetersPerSecond: 1.4, // Standard ~5 km/h
    avoidStairs: false,
    preferRamps: false,
    preferElevators: false,
    avoidSteepPaths: false,
    allowAccessibleEdgesOnly: false,
    maxSteepness: 50,
  },
  accessible: {
    id: 'accessible',
    name: 'Barrier-Free Accessible',
    description: 'Strict 100% barrier-free route using gentle ramps, elevators, and wide corridors.',
    walkingSpeedMetersPerSecond: 1.1, // Wheelchair & assisted pace ~4 km/h
    avoidStairs: true,
    preferRamps: true,
    preferElevators: true,
    avoidSteepPaths: true,
    allowAccessibleEdgesOnly: true,
    maxSteepness: 12,
  },
  'reduced-mobility': {
    id: 'reduced-mobility',
    name: 'Reduced Mobility / Gentle Pace',
    description: 'No stairs, low incline, prefers elevators and gentle walkways with seating.',
    walkingSpeedMetersPerSecond: 0.95, // Gentle pace
    avoidStairs: true,
    preferRamps: true,
    preferElevators: true,
    avoidSteepPaths: true,
    allowAccessibleEdgesOnly: false,
    maxSteepness: 15,
  },
  fast: {
    id: 'fast',
    name: 'Brisk / Fastest',
    description: 'Fast-paced direct walking route for quick transfers.',
    walkingSpeedMetersPerSecond: 1.8, // Brisk ~6.5 km/h
    avoidStairs: false,
    preferRamps: false,
    preferElevators: false,
    avoidSteepPaths: false,
    allowAccessibleEdgesOnly: false,
    maxSteepness: 60,
  },
};

export interface RoutingOptions {
  algorithm?: RoutingAlgorithmType;
  profile?: RoutingProfile;
  routePreference?: RoutePreferenceType;
  avoidStairs?: boolean;
  preferAccessible?: boolean;
  allowElevators?: boolean;
  wheelchairAccessibleOnly?: boolean;
  preferElevators?: boolean;
  preferRamps?: boolean;
  avoidSteepPaths?: boolean;
  maxSteepnessThreshold?: number;
  walkingSpeedMetersPerSecond?: number;
  audioAssistance?: boolean;
  lowSensoryRoute?: boolean;
  timeoutMs?: number;
  abortSignal?: AbortSignal;
}

export interface RouteMetrics {
  algorithm: RoutingAlgorithmType;
  nodesVisited: number;
  edgesEvaluated: number;
  executionTimeMs: number;
  pathLengthMeters: number;
  graphNodeCount?: number;
  graphEdgeCount?: number;
}

export type RoutingErrorCode =
  | 'INVALID_ORIGIN'
  | 'INVALID_DESTINATION'
  | 'INVALID_GRAPH'
  | 'NO_PATH'
  | 'NO_ACCESSIBLE_ROUTE'
  | 'INVALID_ACCESSIBILITY_DATA'
  | 'UNKNOWN_ACCESSIBILITY'
  | 'INVALID_PROFILE'
  | 'NO_ROUTE'
  | 'ROUTING_TIMEOUT'
  | 'ROUTING_CANCELLED'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'INVALID_EDGE'
  | 'NEGATIVE_WEIGHT'
  | 'UNKNOWN_ERROR';

export interface RoutingError {
  code: RoutingErrorCode;
  message: string;
  technicalMessage?: string;
  retryable?: boolean;
  canFallbackToNormal?: boolean;
}

export interface NavigationStep {
  id: string;
  instruction: string;
  subInstruction?: string;
  type:
    | TurnType
    | 'straight'
    | 'ramp_up'
    | 'ramp_down'
    | 'stairs_up'
    | 'stairs_down'
    | 'elevator_up'
    | 'elevator_down'
    | 'start'
    | 'arrive';
  movementType:
    | 'straight'
    | 'turn_left'
    | 'turn_right'
    | 'ramp_up'
    | 'ramp_down'
    | 'stairs_up'
    | 'stairs_down'
    | 'elevator_up'
    | 'elevator_down'
    | 'enter_building'
    | 'arrive';
  distanceMeters: number;
  durationSeconds: number;
  fromNodeId?: string;
  toNodeId?: string;
  floorLevel: number;
  isAccessible: boolean;
  spokenCue: string;
  edgeType?: EdgeType;
  accessibilityNotes?: string;
}

export interface GeoJSONLineString {
  type: 'LineString';
  coordinates: Array<[number, number]>; // [x, y] or [lng, lat]
}

export interface PathfindingResult {
  success: boolean;
  algorithm: RoutingAlgorithmType;
  startNodeId: string;
  destinationNodeId: string;
  nodeIds: string[];
  edgeIds: string[];
  totalCostMeters: number;
  metrics: RouteMetrics;
  exploredNodes: string[];
  frontierNodes?: string[];
  error?: RoutingError;
}

export interface RouteDifferenceVsNormal {
  distanceDiffMeters: number;
  durationDiffSeconds: number;
  stairsAvoidedCount: number;
  extraRampsCount: number;
  extraElevatorsCount: number;
}

export interface RouteAccessibilityDetails {
  avoidsStairs: boolean;
  usesRamps: boolean;
  usesElevators: boolean;
  accessibilityConfidence: 'high' | 'medium' | 'low';
  stairsCount: number;
  rampsCount: number;
  elevatorsCount: number;
  unknownSegmentsCount: number;
  verifiedSegmentsCount: number;
  explanation: string;
  differenceVsNormal?: RouteDifferenceVsNormal;
}

export interface RouteResult {
  id: string;
  success: boolean;
  algorithm: RoutingAlgorithmType;
  profileId: string;
  routePreference: RoutePreferenceType;
  startNodeId: string;
  destinationNodeId: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  nodeIds: string[];
  edgeIds: string[];
  geometry: GeoJSONLineString;
  pathPoints: Array<{ x: number; y: number }>;
  distanceMeters: number;
  estimatedDurationMinutes: number;
  estimatedDurationSeconds: number;
  navigationSteps: NavigationStep[];
  isWheelchairAccessible: boolean;
  hasElevators: boolean;
  hasRamps: boolean;
  hasStairs: boolean;
  warnings: string[];
  metrics: RouteMetrics;
  accessibility?: RouteAccessibilityDetails;
  exploredNodes?: string[];
  error?: RoutingError;
}
