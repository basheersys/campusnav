import type { NavigationRoute, RouteOptions, RouteStep } from '../types/route';
import { CAMPUS_LOCATIONS } from '../data/locations';

interface GraphNode {
  id: string;
  name: string;
  x: number; // 0-100 percentage
  y: number;
  floor: number;
  buildingId?: string;
  isRamp?: boolean;
  isElevator?: boolean;
  isStair?: boolean;
}

interface GraphEdge {
  from: string;
  to: string;
  distanceMeters: number;
  isRamp?: boolean;
  isElevator?: boolean;
  isStair?: boolean;
  instruction: string;
  spokenCue: string;
  movementType: 'straight' | 'turn_left' | 'turn_right' | 'ramp_up' | 'ramp_down' | 'elevator_up' | 'elevator_down' | 'stairs_up' | 'stairs_down' | 'enter_building' | 'arrive';
}

// Campus Walkway & Waypoint Graph Nodes
const GRAPH_NODES: Record<string, GraphNode> = {
  'node-gate': { id: 'node-gate', name: 'Main Gate Checkpoint', x: 14, y: 20, floor: 0 },
  'node-north-path': { id: 'node-north-path', name: 'North Boulevard Promenade', x: 20, y: 26, floor: 0 },
  'node-admin-ramp': { id: 'node-admin-ramp', name: 'Admin Block Ramp Entrance', x: 22, y: 32, floor: 0, isRamp: true },
  'node-admin-bld': { id: 'node-admin-bld', name: 'Admin Block Foyer', x: 22, y: 35, floor: 0, buildingId: 'bld-admin' },
  'node-admin-elev': { id: 'node-admin-elev', name: 'Admin Elevator Shaft', x: 23, y: 36, floor: 0, isElevator: true },
  'node-admin-fl1': { id: 'node-admin-fl1', name: 'Admin Block 1st Floor', x: 22, y: 35, floor: 1, buildingId: 'bld-admin' },

  'node-quad-west': { id: 'node-quad-west', name: 'West Quadrangle Walkway', x: 30, y: 38, floor: 0 },
  'node-quad-center': { id: 'node-quad-center', name: 'Central Quadrangle Intersection', x: 42, y: 44, floor: 0 },
  'node-quad-east': { id: 'node-quad-east', name: 'East Quadrangle Pathway', x: 58, y: 45, floor: 0 },

  'node-cse-ramp': { id: 'node-cse-ramp', name: 'CSE Building Accessible Ramp', x: 43, y: 32, floor: 0, isRamp: true },
  'node-cse-g0': { id: 'node-cse-g0', name: 'CSE Ground Floor Lobby', x: 45, y: 29, floor: 0, buildingId: 'bld-cse' },
  'node-cse-elev': { id: 'node-cse-elev', name: 'CSE Glass Elevator Bay', x: 46, y: 28, floor: 0, isElevator: true },
  'node-cse-stairs': { id: 'node-cse-stairs', name: 'CSE Main Central Staircase', x: 44, y: 28, floor: 0, isStair: true },
  'node-cse-fl1': { id: 'node-cse-fl1', name: 'CSE 1st Floor AI Labs Wing', x: 45, y: 28, floor: 1, buildingId: 'bld-cse' },

  'node-ece-path': { id: 'node-ece-path', name: 'ECE North Plaza Concourse', x: 62, y: 32, floor: 0 },
  'node-ece-ramp': { id: 'node-ece-ramp', name: 'ECE Low-Incline Ramp', x: 66, y: 33, floor: 0, isRamp: true },
  'node-ece-g0': { id: 'node-ece-g0', name: 'ECE Ground Floor Lobby', x: 68, y: 32, floor: 0, buildingId: 'bld-ece' },

  'node-lib-path': { id: 'node-lib-path', name: 'Library Botanical Walkway', x: 48, y: 50, floor: 0 },
  'node-lib-ramp': { id: 'node-lib-ramp', name: 'Library Grand Access Ramp', x: 49, y: 53, floor: 0, isRamp: true },
  'node-lib-g0': { id: 'node-lib-g0', name: 'Central Library Atrium', x: 50, y: 55, floor: 0, buildingId: 'bld-library' },
  'node-lib-elev': { id: 'node-lib-elev', name: 'Library South Elevator', x: 52, y: 56, floor: 0, isElevator: true },
  'node-lib-fl1': { id: 'node-lib-fl1', name: 'Library 1st Floor Journals', x: 50, y: 55, floor: 1, buildingId: 'bld-library' },

  'node-aud-path': { id: 'node-aud-path', name: 'Auditorium Grand Esplanade', x: 72, y: 48, floor: 0 },
  'node-aud-ramp': { id: 'node-aud-ramp', name: 'Auditorium Barrier-Free Ramp', x: 76, y: 50, floor: 0, isRamp: true },
  'node-aud-g0': { id: 'node-aud-g0', name: 'Auditorium Orchestra Entrance', x: 78, y: 52, floor: 0, buildingId: 'bld-auditorium' },

  'node-health-path': { id: 'node-health-path', name: 'Health Center Emergency Lane', x: 28, y: 58, floor: 0 },
  'node-health-ramp': { id: 'node-health-ramp', name: 'Clinic Triage Ramp', x: 27, y: 64, floor: 0, isRamp: true },
  'node-health-g0': { id: 'node-health-g0', name: 'Health Clinic Reception', x: 26, y: 68, floor: 0, buildingId: 'bld-health' },

  'node-cafeteria-path': { id: 'node-cafeteria-path', name: 'Green Canopy Dining Plaza', x: 56, y: 65, floor: 0 },
  'node-cafeteria-g0': { id: 'node-cafeteria-g0', name: 'Food Court Ground Hall', x: 62, y: 72, floor: 0, buildingId: 'bld-cafeteria' },

  'node-sports-path': { id: 'node-sports-path', name: 'Sports Complex Concourse', x: 75, y: 72, floor: 0 },
  'node-sports-ramp': { id: 'node-sports-ramp', name: 'Arena Ramp Gateway', x: 80, y: 75, floor: 0, isRamp: true },
  'node-sports-g0': { id: 'node-sports-g0', name: 'Arena Spectator Lobby', x: 84, y: 78, floor: 0, buildingId: 'bld-sports' },

  'node-mech-path': { id: 'node-mech-path', name: 'Robotics Workshop Yard', x: 35, y: 45, floor: 0 },
  'node-mech-g0': { id: 'node-mech-g0', name: 'Advanced Fabrication Floor', x: 34, y: 48, floor: 0, buildingId: 'bld-mech' },
};

// Bi-directional Graph Edges
const GRAPH_EDGES: GraphEdge[] = [
  // Gate to Admin & North Promenade
  { from: 'node-gate', to: 'node-north-path', distanceMeters: 60, instruction: 'Head south along the North Boulevard promenade with tactile paving.', spokenCue: 'Head south along the North Boulevard promenade.', movementType: 'straight' },
  { from: 'node-north-path', to: 'node-admin-ramp', distanceMeters: 45, instruction: 'Turn right toward the Admin Secretariat barrier-free ramp.', spokenCue: 'Turn right toward the Admin Secretariat ramp.', movementType: 'turn_right', isRamp: true },
  { from: 'node-admin-ramp', to: 'node-admin-bld', distanceMeters: 20, instruction: 'Ascend the gentle ramp into the Admin Block foyer.', spokenCue: 'Ascend the gentle ramp into the Admin Block foyer.', movementType: 'ramp_up', isRamp: true },
  { from: 'node-admin-bld', to: 'node-admin-elev', distanceMeters: 15, instruction: 'Walk toward the Braille-accessible elevator bay on your left.', spokenCue: 'Take the elevator bay on your left.', movementType: 'straight', isElevator: true },
  { from: 'node-admin-elev', to: 'node-admin-fl1', distanceMeters: 10, instruction: 'Take elevator up to Floor 1 (Registrar & Dean Offices).', spokenCue: 'Take the elevator to the first floor.', movementType: 'elevator_up', isElevator: true },

  // North Path to Central Quad
  { from: 'node-north-path', to: 'node-quad-west', distanceMeters: 75, instruction: 'Continue south onto the West Quadrangle garden walkway.', spokenCue: 'Continue south along the garden walkway.', movementType: 'straight' },
  { from: 'node-quad-west', to: 'node-quad-center', distanceMeters: 65, instruction: 'Turn left at the central stone plaza intersection.', spokenCue: 'Turn left at the central stone plaza.', movementType: 'turn_left' },
  { from: 'node-quad-center', to: 'node-quad-east', distanceMeters: 70, instruction: 'Cross the open quadrangle plaza toward the east gardens.', spokenCue: 'Cross the quadrangle plaza toward the east gardens.', movementType: 'straight' },

  // Quad to CSE Wing
  { from: 'node-quad-west', to: 'node-cse-ramp', distanceMeters: 55, instruction: 'Turn toward the Computer Science building ramp entrance.', spokenCue: 'Turn toward the Computer Science building ramp entrance.', movementType: 'turn_left', isRamp: true },
  { from: 'node-cse-ramp', to: 'node-cse-g0', distanceMeters: 25, instruction: 'Take the wide accessible ramp into the CSE lobby.', spokenCue: 'Take the ramp into the CSE lobby.', movementType: 'ramp_up', isRamp: true },
  { from: 'node-cse-g0', to: 'node-cse-elev', distanceMeters: 15, instruction: 'Approach the glass elevator bay next to the AI gallery.', spokenCue: 'Approach the elevator bay next to the AI gallery.', movementType: 'straight', isElevator: true },
  { from: 'node-cse-elev', to: 'node-cse-fl1', distanceMeters: 10, instruction: 'Take elevator to Floor 1: Room CS-204 NVIDIA AI Studio.', spokenCue: 'Take the elevator to Floor 1 for NVIDIA AI Studio.', movementType: 'elevator_up', isElevator: true },
  { from: 'node-cse-g0', to: 'node-cse-stairs', distanceMeters: 12, instruction: 'Ascend the central concrete staircase to Floor 1.', spokenCue: 'Take the central staircase to Floor 1.', movementType: 'stairs_up', isStair: true },
  { from: 'node-cse-stairs', to: 'node-cse-fl1', distanceMeters: 12, instruction: 'Arrive on Floor 1 landing and proceed down hallway.', spokenCue: 'Arrive on Floor 1 and proceed down the hallway.', movementType: 'straight', isStair: true },

  // Quad to ECE Wing
  { from: 'node-quad-east', to: 'node-ece-path', distanceMeters: 60, instruction: 'Walk northeast along the paved path toward the ECE Block.', spokenCue: 'Walk northeast toward the ECE Block.', movementType: 'turn_left' },
  { from: 'node-ece-path', to: 'node-ece-ramp', distanceMeters: 30, instruction: 'Follow the tactile paving up the low-incline ramp.', spokenCue: 'Follow tactile paving up the ramp.', movementType: 'ramp_up', isRamp: true },
  { from: 'node-ece-ramp', to: 'node-ece-g0', distanceMeters: 15, instruction: 'Enter the ECE Embedded Systems ground foyer.', spokenCue: 'Enter the ECE ground foyer.', movementType: 'arrive' },

  // Quad to Library
  { from: 'node-quad-center', to: 'node-lib-path', distanceMeters: 45, instruction: 'Walk south along the library botanical avenue.', spokenCue: 'Walk south along the botanical avenue.', movementType: 'straight' },
  { from: 'node-lib-path', to: 'node-lib-ramp', distanceMeters: 25, instruction: 'Ascend the grand low-grade ramp to the Library sliding doors.', spokenCue: 'Ascend the ramp to the Library main doors.', movementType: 'ramp_up', isRamp: true },
  { from: 'node-lib-ramp', to: 'node-lib-g0', distanceMeters: 15, instruction: 'Pass through the automated RFID turnstiles into the Central Library atrium.', spokenCue: 'Enter through turnstiles into the Central Library atrium.', movementType: 'arrive' },
  { from: 'node-lib-g0', to: 'node-lib-elev', distanceMeters: 20, instruction: 'Head south-west toward the Braille passenger elevator.', spokenCue: 'Take the elevator to upper research floors.', movementType: 'straight', isElevator: true },
  { from: 'node-lib-elev', to: 'node-lib-fl1', distanceMeters: 10, instruction: 'Ride elevator to Floor 1: STEM Periodicals & Group Study.', spokenCue: 'Ride elevator to Floor 1.', movementType: 'elevator_up', isElevator: true },

  // Quad to Auditorium
  { from: 'node-quad-east', to: 'node-aud-path', distanceMeters: 70, instruction: 'Continue east toward the Grand Auditorium colonnade.', spokenCue: 'Continue east toward the Grand Auditorium colonnade.', movementType: 'straight' },
  { from: 'node-aud-path', to: 'node-aud-ramp', distanceMeters: 35, instruction: 'Turn right onto the barrier-free auditorium ramp.', spokenCue: 'Turn right onto the barrier-free auditorium ramp.', movementType: 'turn_right', isRamp: true },
  { from: 'node-aud-ramp', to: 'node-aud-g0', distanceMeters: 20, instruction: 'Enter the Grand Convocation Hall main orchestra foyer.', spokenCue: 'Enter the Grand Convocation Hall main orchestra foyer.', movementType: 'arrive' },

  // Quad to Health Center
  { from: 'node-quad-west', to: 'node-health-path', distanceMeters: 80, instruction: 'Follow the dedicated medical path southwest toward the Health Center.', spokenCue: 'Follow the medical path southwest toward the Health Center.', movementType: 'turn_right' },
  { from: 'node-health-path', to: 'node-health-ramp', distanceMeters: 35, instruction: 'Approach the ambulance bay and triage ramp.', spokenCue: 'Approach the ambulance bay and triage ramp.', movementType: 'straight', isRamp: true },
  { from: 'node-health-ramp', to: 'node-health-g0', distanceMeters: 15, instruction: 'Enter the 24/7 Urgent Medical Clinic reception.', spokenCue: 'Enter the 24/7 Medical Clinic reception.', movementType: 'arrive' },

  // Quad / Library to Cafeteria
  { from: 'node-lib-path', to: 'node-cafeteria-path', distanceMeters: 75, instruction: 'Walk southeast along the shaded canopy pathway.', spokenCue: 'Walk southeast toward the dining court.', movementType: 'turn_left' },
  { from: 'node-cafeteria-path', to: 'node-cafeteria-g0', distanceMeters: 40, instruction: 'Enter The Green Canopy Food Court through the level patio entrance.', spokenCue: 'Enter The Green Canopy Food Court.', movementType: 'arrive' },

  // Cafeteria to Sports Arena
  { from: 'node-cafeteria-path', to: 'node-sports-path', distanceMeters: 85, instruction: 'Head east on the athletic boulevard toward the Sports Arena.', spokenCue: 'Head east toward the Sports Arena.', movementType: 'straight' },
  { from: 'node-sports-path', to: 'node-sports-ramp', distanceMeters: 30, instruction: 'Take the spectator accessibility ramp.', spokenCue: 'Take the spectator accessibility ramp.', movementType: 'ramp_up', isRamp: true },
  { from: 'node-sports-ramp', to: 'node-sports-g0', distanceMeters: 20, instruction: 'Arrive at the Major Dhyan Chand Sports Arena lobby.', spokenCue: 'Arrive at the Sports Arena lobby.', movementType: 'arrive' },

  // Quad to Mechanical Robotics Lab
  { from: 'node-quad-center', to: 'node-mech-path', distanceMeters: 50, instruction: 'Head southwest toward the Mechanical Engineering workshop complex.', spokenCue: 'Head southwest toward the Mechanical workshop.', movementType: 'turn_right' },
  { from: 'node-mech-path', to: 'node-mech-g0', distanceMeters: 25, instruction: 'Enter the Autonomous Systems & Robotics fabrication lab.', spokenCue: 'Enter the Robotics fabrication lab.', movementType: 'arrive' },
];

// Map location IDs to their nearest graph node anchor
const LOCATION_NODE_MAP: Record<string, string> = {
  'loc-main-gate': 'node-gate',
  'loc-admin-block': 'node-admin-bld',
  'loc-cse-block': 'node-cse-fl1',
  'loc-ece-block': 'node-ece-g0',
  'loc-central-library': 'node-lib-g0',
  'loc-grand-auditorium': 'node-aud-g0',
  'loc-health-center': 'node-health-g0',
  'loc-central-cafeteria': 'node-cafeteria-g0',
  'loc-indoor-sports-complex': 'node-sports-g0',
  'loc-mech-robotics-lab': 'node-mech-g0',
};

// Build undirected adjacency list
function buildAdjacencyList(options: RouteOptions) {
  const adj: Record<string, Array<GraphEdge & { targetNode: string }>> = {};

  for (const nodeKey of Object.keys(GRAPH_NODES)) {
    adj[nodeKey] = [];
  }

  for (const edge of GRAPH_EDGES) {
    // If wheelchair accessible only: discard stairs completely!
    if (options.wheelchairAccessibleOnly && edge.isStair) {
      continue;
    }
    // If prefer elevators and not wheelchair, add penalty to stairs
    let weight = edge.distanceMeters;
    if (edge.isStair && options.avoidStairs) {
      weight *= 10;
    }
    if (edge.isElevator && options.preferElevators) {
      weight *= 0.5; // Encourages elevator paths
    }

    // Forward
    adj[edge.from]?.push({ ...edge, targetNode: edge.to, distanceMeters: weight });
    // Reverse
    const reverseMovement =
      edge.movementType === 'ramp_up' ? 'ramp_down' :
      edge.movementType === 'ramp_down' ? 'ramp_up' :
      edge.movementType === 'elevator_up' ? 'elevator_down' :
      edge.movementType === 'elevator_down' ? 'elevator_up' :
      edge.movementType === 'stairs_up' ? 'stairs_down' :
      edge.movementType === 'stairs_down' ? 'stairs_up' :
      edge.movementType === 'turn_left' ? 'turn_right' :
      edge.movementType === 'turn_right' ? 'turn_left' : edge.movementType;

    adj[edge.to]?.push({
      ...edge,
      from: edge.to,
      to: edge.from,
      targetNode: edge.from,
      movementType: reverseMovement,
      distanceMeters: weight,
    });
  }

  return adj;
}

export function calculateCampusRoute(
  originLocationId: string,
  destinationLocationId: string,
  options: RouteOptions
): NavigationRoute | null {
  const startNodeId = LOCATION_NODE_MAP[originLocationId] || 'node-gate';
  const destNodeId = LOCATION_NODE_MAP[destinationLocationId] || 'node-lib-g0';

  const originLoc = CAMPUS_LOCATIONS.find((l) => l.id === originLocationId);
  const destLoc = CAMPUS_LOCATIONS.find((l) => l.id === destinationLocationId);

  if (startNodeId === destNodeId) {
    return {
      id: `route-${Date.now()}`,
      originId: originLocationId,
      originName: originLoc?.name || 'Current Location',
      destinationId: destinationLocationId,
      destinationName: destLoc?.name || 'Destination',
      totalDistanceMeters: 0,
      estimatedDurationMinutes: 0,
      steps: [
        {
          id: 'step-0',
          instruction: 'You are already at your destination.',
          distanceMeters: 0,
          durationSeconds: 0,
          movementType: 'arrive',
          isAccessible: true,
          floorLevel: destLoc?.floor ?? 0,
          spokenCue: 'You have arrived at your destination.',
        },
      ],
      isWheelchairAccessible: true,
      hasElevators: false,
      hasRamps: false,
      hasStairs: false,
      pathPoints: [{ x: originLoc?.coordinates.x || 50, y: originLoc?.coordinates.y || 50 }],
      warnings: [],
    };
  }

  const adj = buildAdjacencyList(options);
  const distances: Record<string, number> = {};
  const previous: Record<string, { node: string; edge: GraphEdge } | null> = {};
  const unvisited = new Set<string>();

  for (const nodeKey of Object.keys(GRAPH_NODES)) {
    distances[nodeKey] = Infinity;
    previous[nodeKey] = null;
    unvisited.add(nodeKey);
  }

  distances[startNodeId] = 0;

  while (unvisited.size > 0) {
    let closestNode: string | null = null;
    let minDistance = Infinity;

    for (const node of unvisited) {
      if (distances[node] < minDistance) {
        minDistance = distances[node];
        closestNode = node;
      }
    }

    if (!closestNode || minDistance === Infinity) break;
    if (closestNode === destNodeId) break;

    unvisited.delete(closestNode);

    const neighbors = adj[closestNode] || [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.targetNode)) continue;

      const alt = distances[closestNode] + neighbor.distanceMeters;
      if (alt < distances[neighbor.targetNode]) {
        distances[neighbor.targetNode] = alt;
        previous[neighbor.targetNode] = { node: closestNode, edge: neighbor };
      }
    }
  }

  // Backtrack path
  const pathNodes: string[] = [];
  const steps: RouteStep[] = [];
  let curr: string | null = destNodeId;
  let totalDistance = 0;
  let hasElevators = false;
  let hasRamps = false;
  let hasStairs = false;

  const tempEdges: GraphEdge[] = [];

  while (curr && previous[curr]) {
    pathNodes.unshift(curr);
    const prevStep: { node: string; edge: GraphEdge } = previous[curr]!;
    tempEdges.unshift(prevStep.edge);
    totalDistance += prevStep.edge.distanceMeters;
    if (prevStep.edge.isElevator) hasElevators = true;
    if (prevStep.edge.isRamp) hasRamps = true;
    if (prevStep.edge.isStair) hasStairs = true;
    curr = prevStep.node;
  }
  if (curr) pathNodes.unshift(curr);

  if (pathNodes.length <= 1 && startNodeId !== destNodeId) {
    // Fallback direct path
    return null;
  }

  // Construct steps
  tempEdges.forEach((edge, index) => {
    const nodeObj = GRAPH_NODES[edge.to];
    const duration = Math.round((edge.distanceMeters / 1.2)); // 1.2 m/s avg walking speed
    steps.push({
      id: `step-${index}`,
      instruction: edge.instruction,
      subInstruction: edge.isRamp ? 'Wheelchair ramp (slope < 5%)' : edge.isElevator ? 'Braille & audio announcement elevator' : undefined,
      distanceMeters: Math.round(edge.distanceMeters),
      durationSeconds: Math.max(15, duration),
      movementType: edge.movementType,
      isAccessible: !edge.isStair,
      floorLevel: nodeObj?.floor ?? 0,
      spokenCue: edge.spokenCue,
    });
  });

  // Final arrive step
  steps.push({
    id: `step-arrive`,
    instruction: `Arrive at ${destLoc?.name || 'Destination'}.`,
    subInstruction: destLoc?.roomNumber ? `Room: ${destLoc.roomNumber} (${destLoc.buildingName})` : destLoc?.buildingName,
    distanceMeters: 0,
    durationSeconds: 0,
    movementType: 'arrive',
    isAccessible: true,
    floorLevel: destLoc?.floor ?? 0,
    spokenCue: `You have arrived at ${destLoc?.name || 'your destination'}.`,
  });

  const pathPoints = pathNodes.map((nodeId) => {
    const node = GRAPH_NODES[nodeId];
    return { x: node?.x || 50, y: node?.y || 50 };
  });

  const warnings: string[] = [];
  if (options.wheelchairAccessibleOnly && hasStairs) {
    warnings.push('Warning: Route contains stairs and is not fully wheelchair accessible.');
  }
  if (!options.wheelchairAccessibleOnly && hasStairs) {
    warnings.push('Note: Route utilizes stairs. Switch to Wheelchair mode for elevators/ramps.');
  }

  return {
    id: `route-${Date.now()}`,
    originId: originLocationId,
    originName: originLoc?.name || 'Start Point',
    destinationId: destinationLocationId,
    destinationName: destLoc?.name || 'Destination',
    totalDistanceMeters: Math.round(totalDistance),
    estimatedDurationMinutes: Math.max(1, Math.round(totalDistance / 70)), // 70m/min avg
    steps,
    isWheelchairAccessible: !hasStairs,
    hasElevators,
    hasRamps,
    hasStairs,
    pathPoints,
    warnings,
  };
}
