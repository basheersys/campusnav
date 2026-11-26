export type MovementType =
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

export interface RouteStep {
  id: string;
  instruction: string;
  subInstruction?: string;
  distanceMeters: number;
  durationSeconds: number;
  movementType: MovementType;
  isAccessible: boolean;
  floorLevel: number;
  spokenCue: string;
}

export interface RouteOptions {
  wheelchairAccessibleOnly: boolean;
  preferElevators: boolean;
  avoidStairs: boolean;
  audioAssistance: boolean;
  lowSensoryRoute: boolean;
}

export interface NavigationRoute {
  id: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  totalDistanceMeters: number;
  estimatedDurationMinutes: number;
  steps: RouteStep[];
  isWheelchairAccessible: boolean;
  hasElevators: boolean;
  hasRamps: boolean;
  hasStairs: boolean;
  pathPoints: Array<{ x: number; y: number }>;
  warnings: string[];
}
