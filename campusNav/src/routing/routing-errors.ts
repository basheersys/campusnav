import type { RoutingError, RoutingErrorCode } from './types';

const USER_FRIENDLY_MESSAGES: Record<RoutingErrorCode, string> = {
  INVALID_ORIGIN: 'Starting location unavailable. Please select a valid origin.',
  INVALID_DESTINATION: 'Destination location unavailable. Please select a valid destination.',
  INVALID_GRAPH: 'Navigation map data is currently unavailable. Please reload the map.',
  NO_PATH: 'No walking route is available between these two campus locations.',
  NO_ACCESSIBLE_ROUTE:
    'No 100% barrier-free accessible route found for this destination. All paths require stairways.',
  INVALID_ACCESSIBILITY_DATA:
    'Accessibility data is incomplete for some path segments.',
  UNKNOWN_ACCESSIBILITY:
    'Accessibility information is not yet verified for parts of this route.',
  INVALID_PROFILE:
    'The selected routing profile configuration is invalid.',
  NO_ROUTE:
    'No viable route found matching your current preference constraints.',
  ROUTING_TIMEOUT:
    'Route calculation exceeded time budget. Please retry.',
  ROUTING_CANCELLED:
    'Route calculation was replaced by a newer navigation request.',
  TIMEOUT:
    'Route calculation took too long. Please try selecting a different point or retry.',
  CANCELLED:
    'Route calculation was cancelled by a newer request.',
  INVALID_EDGE:
    'A walkway segment has invalid configuration.',
  NEGATIVE_WEIGHT:
    'Navigation graph detected an invalid negative edge cost.',
  UNKNOWN_ERROR:
    'An unexpected issue occurred while finding the best route. Please retry.',
};

export function createRoutingError(
  code: RoutingErrorCode,
  technicalMessage?: string,
  retryable: boolean = true,
  canFallbackToNormal: boolean = false
): RoutingError {
  return {
    code,
    message: USER_FRIENDLY_MESSAGES[code] || USER_FRIENDLY_MESSAGES.UNKNOWN_ERROR,
    technicalMessage,
    retryable,
    canFallbackToNormal: code === 'NO_ACCESSIBLE_ROUTE' || canFallbackToNormal,
  };
}
