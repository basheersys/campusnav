import type { NavigationGraph } from '../graph/NavigationGraph';
import type { NavigationStep, RoutingProfile, EdgeType } from './types';
import { calculateBearing, classifyTurn, type TurnType } from '../geo/bearing';

/**
 * Generates human-readable, turn-by-turn navigation instructions for a route,
 * with accessibility markers and multi-floor level guidance.
 */
export function generateNavigationSteps(
  nodeIds: string[],
  edgeIds: string[],
  originName: string,
  destinationName: string,
  graph: NavigationGraph,
  profile?: RoutingProfile
): NavigationStep[] {
  const steps: NavigationStep[] = [];
  const walkingSpeed = profile?.walkingSpeedMetersPerSecond || 1.4;

  if (nodeIds.length <= 1) {
    steps.push({
      id: 'step-0',
      instruction: `You are already at ${destinationName}.`,
      subInstruction: 'Origin and destination are the same location.',
      type: 'arrive',
      movementType: 'arrive',
      distanceMeters: 0,
      durationSeconds: 0,
      floorLevel: 0,
      isAccessible: true,
      spokenCue: `You are already at ${destinationName}.`,
    });
    return steps;
  }

  // 1. Initial Start Step
  const startNode = graph.nodeMap.get(nodeIds[0]);
  const secondNode = graph.nodeMap.get(nodeIds[1]);
  let initialBearing = 0;

  if (startNode && secondNode) {
    initialBearing = calculateBearing(startNode.x, startNode.y, secondNode.x, secondNode.y);
  }

  const startHeading =
    initialBearing >= 315 || initialBearing < 45
      ? 'north'
      : initialBearing >= 45 && initialBearing < 135
      ? 'east'
      : initialBearing >= 135 && initialBearing < 225
      ? 'south'
      : 'west';

  steps.push({
    id: 'step-start',
    instruction: `Start at ${originName}, facing ${startHeading}.`,
    subInstruction: 'Proceed onto the campus concourse.',
    type: 'start',
    movementType: 'straight',
    distanceMeters: 0,
    durationSeconds: 0,
    fromNodeId: nodeIds[0],
    toNodeId: nodeIds[0],
    floorLevel: startNode?.floor ?? 0,
    isAccessible: true,
    spokenCue: `Start at ${originName}, head ${startHeading}.`,
  });

  // 2. Intermediate Waypoint & Turn Steps
  let prevBearing = initialBearing;

  for (let i = 0; i < nodeIds.length - 1; i++) {
    const fromId = nodeIds[i];
    const toId = nodeIds[i + 1];
    const fromNode = graph.nodeMap.get(fromId);
    const toNode = graph.nodeMap.get(toId);

    if (!fromNode || !toNode) continue;

    // Find the matching edge in the adjacency list
    const adjEdges = graph.adjacency.get(fromId) || [];
    const matchedEdge = adjEdges.find((e) => e.targetNodeId === toId);

    const distMeters = matchedEdge ? matchedEdge.originalDistanceMeters : 20;
    const durationSeconds = Math.max(5, Math.round(distMeters / walkingSpeed));

    const currentBearing = calculateBearing(fromNode.x, fromNode.y, toNode.x, toNode.y);
    const turnType: TurnType = i === 0 ? 'straight' : classifyTurn(prevBearing, currentBearing);
    prevBearing = currentBearing;

    // Movement categorization
    let movementType = matchedEdge?.movementType || 'straight';
    let instruction = matchedEdge?.instruction;
    let subInstruction: string | undefined;
    let accessibilityNotes: string | undefined;

    const edgeType: EdgeType = matchedEdge?.type || 'walkway';

    if (matchedEdge?.isElevator || edgeType === 'elevator') {
      movementType = toNode.floor > fromNode.floor ? 'elevator_up' : 'elevator_down';
      instruction = `Take elevator to Floor ${toNode.floor} (${toNode.name}).`;
      subInstruction = 'Accessible elevator equipped with Braille keypad and audio cues.';
      accessibilityNotes = 'Level floor transition via elevator.';
    } else if (matchedEdge?.isRamp || edgeType === 'ramp') {
      movementType = toNode.floor > fromNode.floor ? 'ramp_up' : 'ramp_down';
      instruction = `Ascend gentle accessible ramp toward ${toNode.name}.`;
      subInstruction = 'Slope grade < 6%, equipped with tactile handrails.';
      accessibilityNotes = 'Low-incline ADA compliant ramp.';
    } else if (matchedEdge?.isStair || edgeType === 'stairs') {
      movementType = toNode.floor > fromNode.floor ? 'stairs_up' : 'stairs_down';
      instruction = `Take staircase ${movementType === 'stairs_up' ? 'up' : 'down'} to ${toNode.name}.`;
      subInstruction = 'Stairs warning: not wheelchair accessible.';
      accessibilityNotes = 'Stair flight requires ambulatory mobility.';
    } else if (!instruction) {
      if (turnType === 'left' || turnType === 'sharp-left') {
        instruction = `Turn left toward ${toNode.name}.`;
        movementType = 'turn_left';
      } else if (turnType === 'right' || turnType === 'sharp-right') {
        instruction = `Turn right toward ${toNode.name}.`;
        movementType = 'turn_right';
      } else if (turnType === 'slight-left') {
        instruction = `Bear slightly left toward ${toNode.name}.`;
        movementType = 'turn_left';
      } else if (turnType === 'slight-right') {
        instruction = `Bear slightly right toward ${toNode.name}.`;
        movementType = 'turn_right';
      } else {
        instruction = `Walk straight for ${Math.round(distMeters)} m toward ${toNode.name}.`;
        movementType = 'straight';
      }
    }

    steps.push({
      id: `step-${i + 1}`,
      instruction,
      subInstruction,
      type: (matchedEdge?.isElevator
        ? movementType
        : matchedEdge?.isRamp
        ? movementType
        : matchedEdge?.isStair
        ? movementType
        : turnType) as NavigationStep['type'],
      movementType,
      distanceMeters: Math.round(distMeters),
      durationSeconds,
      fromNodeId: fromId,
      toNodeId: toId,
      floorLevel: toNode.floor,
      isAccessible: matchedEdge?.isAccessible ?? !matchedEdge?.isStair,
      spokenCue: matchedEdge?.spokenCue || instruction,
      edgeType,
      accessibilityNotes,
    });
  }

  // 3. Final Arrival Step
  const lastNodeId = nodeIds[nodeIds.length - 1];
  const lastNode = graph.nodeMap.get(lastNodeId);

  steps.push({
    id: `step-arrive-${lastNodeId}`,
    instruction: `You have arrived at ${destinationName}.`,
    subInstruction: lastNode?.buildingId ? `Inside building complex (${lastNode.name})` : undefined,
    type: 'arrive',
    movementType: 'arrive',
    distanceMeters: 0,
    durationSeconds: 0,
    fromNodeId: lastNodeId,
    toNodeId: lastNodeId,
    floorLevel: lastNode?.floor ?? 0,
    isAccessible: true,
    spokenCue: `You have arrived at ${destinationName}.`,
  });

  return steps;
}
