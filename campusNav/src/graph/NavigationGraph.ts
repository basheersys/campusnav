/**
 * CampusNav Navigation Graph Types and Interfaces
 * Phase 4 Multi-Floor and Accessibility-Aware Graph Schema
 */
import type { EdgeType, AccessibilityAttributes, GeoJSONLineString } from '../routing/types';

export interface NavigationNode {
  id: string;
  name: string;
  x: number; // 0-100 percentage in campus 2D space
  y: number; // 0-100 percentage in campus 2D space
  lat?: number;
  lng?: number;
  latitude?: number;
  longitude?: number;
  floor: number; // 0 = Ground Floor, 1 = 1st Floor, etc.
  buildingId?: string;
  isEntrance?: boolean;
  isRamp?: boolean;
  isElevator?: boolean;
  isStair?: boolean;
  tags?: string[];
}

export type EdgeDirection = 'bidirectional' | 'forward' | 'reverse';

export interface NavigationEdge {
  id: string;
  from: string;
  to: string;
  distanceMeters: number;
  direction?: EdgeDirection;
  geometry?: GeoJSONLineString;
  type?: EdgeType;
  accessibility?: AccessibilityAttributes;

  // Convenience helper flags
  isRamp?: boolean;
  isElevator?: boolean;
  isStair?: boolean;
  isAccessible?: boolean;
  instruction?: string;
  spokenCue?: string;
  movementType?:
    | 'straight'
    | 'turn_left'
    | 'turn_right'
    | 'ramp_up'
    | 'ramp_down'
    | 'elevator_up'
    | 'elevator_down'
    | 'stairs_up'
    | 'stairs_down'
    | 'enter_building'
    | 'arrive';
}

export interface GraphAdjacencyEdge {
  edgeId: string;
  targetNodeId: string;
  sourceNodeId: string;
  weight: number;
  originalDistanceMeters: number;
  type: EdgeType;
  accessibility: AccessibilityAttributes;
  isRamp: boolean;
  isElevator: boolean;
  isStair: boolean;
  isAccessible: boolean;
  movementType:
    | 'straight'
    | 'turn_left'
    | 'turn_right'
    | 'ramp_up'
    | 'ramp_down'
    | 'elevator_up'
    | 'elevator_down'
    | 'stairs_up'
    | 'stairs_down'
    | 'enter_building'
    | 'arrive';
  instruction: string;
  spokenCue: string;
}

export interface NavigationGraph {
  nodes: NavigationNode[];
  edges: NavigationEdge[];
  nodeMap: Map<string, NavigationNode>;
  edgeMap: Map<string, NavigationEdge>;
  adjacency: Map<string, GraphAdjacencyEdge[]>;
}

export interface GraphValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
