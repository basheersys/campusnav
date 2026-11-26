/**
 * Bearing and Turn Classification Utilities for Campus Navigation Steps
 */

export type TurnType =
  | 'start'
  | 'straight'
  | 'slight-left'
  | 'left'
  | 'sharp-left'
  | 'slight-right'
  | 'right'
  | 'sharp-right'
  | 'uturn'
  | 'arrive';

/**
 * Calculates initial bearing in degrees (0..360) from point A to point B.
 * 0° = North (decreasing Y), 90° = East (increasing X), 180° = South (increasing Y), 270° = West (decreasing X)
 */
export function calculateBearing(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1; // in screen/canvas space, Y increases downwards

  // Math.atan2(dx, -dy): 0 is North (dy < 0), 90 is East (dx > 0)
  let angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (angleDeg < 0) {
    angleDeg += 360;
  }
  return angleDeg;
}

/**
 * Classifies turn direction based on incoming bearing and outgoing bearing.
 * Delta angle: (outgoing - incoming) normalized to -180..+180
 * Positive = Right turn, Negative = Left turn
 */
export function classifyTurn(
  incomingBearing: number,
  outgoingBearing: number
): TurnType {
  let diff = outgoingBearing - incomingBearing;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;

  const absDiff = Math.abs(diff);

  if (absDiff <= 20) {
    return 'straight';
  } else if (diff > 20 && diff <= 55) {
    return 'slight-right';
  } else if (diff > 55 && diff <= 125) {
    return 'right';
  } else if (diff > 125 && diff <= 160) {
    return 'sharp-right';
  } else if (diff < -20 && diff >= -55) {
    return 'slight-left';
  } else if (diff < -55 && diff >= -125) {
    return 'left';
  } else if (diff < -125 && diff >= -160) {
    return 'sharp-left';
  } else {
    return 'uturn';
  }
}
