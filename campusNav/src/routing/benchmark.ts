import type { NavigationNode, NavigationEdge, NavigationGraph } from '../graph/NavigationGraph';
import { buildNavigationGraph } from '../graph/graph-builder';
import { AStarAlgorithm } from '../algorithms/astar/AStarAlgorithm';
import { DijkstraAlgorithm } from '../algorithms/dijkstra/DijkstraAlgorithm';
import type { RouteMetrics } from './types';

export interface BenchmarkComparisonItem {
  name: string;
  graphSize: { nodes: number; edges: number };
  startNodeId: string;
  destNodeId: string;
  astar: {
    executionTimeMs: number;
    nodesVisited: number;
    edgesEvaluated: number;
    pathLengthMeters: number;
    pathNodeCount: number;
    success: boolean;
  };
  dijkstra: {
    executionTimeMs: number;
    nodesVisited: number;
    edgesEvaluated: number;
    pathLengthMeters: number;
    pathNodeCount: number;
    success: boolean;
  };
  costEquivalent: boolean;
  notes: string;
}

export interface FullBenchmarkReport {
  timestamp: string;
  totalScenariosRun: number;
  allEquivalent: boolean;
  averageSpeedupAStarPercent: number;
  scenarios: BenchmarkComparisonItem[];
}

/**
 * Generates synthetic grid graphs for scalability stress testing.
 */
export function generateSyntheticGridGraph(
  rows: number,
  cols: number,
  spacingMeters: number = 20
): { nodes: NavigationNode[]; edges: NavigationEdge[] } {
  const nodes: NavigationNode[] = [];
  const edges: NavigationEdge[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = `node-${r}-${c}`;
      nodes.push({
        id,
        name: `Grid (${r},${c})`,
        x: (c / (cols - 1 || 1)) * 90 + 5,
        y: (r / (rows - 1 || 1)) * 90 + 5,
        floor: 0,
        lat: 18.06 + r * 0.0005,
        lng: 79.55 + c * 0.0005,
      });

      // Horizontal edge (right)
      if (c < cols - 1) {
        const rightId = `node-${r}-${c + 1}`;
        edges.push({
          id: `edge-h-${r}-${c}`,
          from: id,
          to: rightId,
          distanceMeters: spacingMeters,
          direction: 'bidirectional',
          isAccessible: true,
        });
      }

      // Vertical edge (down)
      if (r < rows - 1) {
        const downId = `node-${r + 1}-${c}`;
        edges.push({
          id: `edge-v-${r}-${c}`,
          from: id,
          to: downId,
          distanceMeters: spacingMeters,
          direction: 'bidirectional',
          isAccessible: true,
        });
      }

      // Occasional diagonal walkway
      if (r < rows - 1 && c < cols - 1 && (r + c) % 3 === 0) {
        const diagId = `node-${r + 1}-${c + 1}`;
        edges.push({
          id: `edge-d-${r}-${c}`,
          from: id,
          to: diagId,
          distanceMeters: Math.round(spacingMeters * 1.414 * 10) / 10,
          direction: 'bidirectional',
          isAccessible: true,
        });
      }
    }
  }

  return { nodes, edges };
}

/**
 * Runs a rigorous benchmark comparing A* and Dijkstra across real campus locations and synthetic graphs.
 */
export function runAlgorithmBenchmark(
  campusGraph: NavigationGraph
): FullBenchmarkReport {
  const astar = new AStarAlgorithm();
  const dijkstra = new DijkstraAlgorithm();

  const scenarios: BenchmarkComparisonItem[] = [];

  // 1. Real Campus Scenario 1: Main Gate -> ECE Ground
  const s1AStar = astar.findPath(campusGraph, 'node-gate', 'node-ece-g0');
  const s1Dijk = dijkstra.findPath(campusGraph, 'node-gate', 'node-ece-g0');
  scenarios.push({
    name: 'Campus Route: Main Gate ➔ ECE Complex',
    graphSize: { nodes: campusGraph.nodes.length, edges: campusGraph.edges.length },
    startNodeId: 'node-gate',
    destNodeId: 'node-ece-g0',
    astar: {
      executionTimeMs: s1AStar.metrics.executionTimeMs,
      nodesVisited: s1AStar.metrics.nodesVisited,
      edgesEvaluated: s1AStar.metrics.edgesEvaluated,
      pathLengthMeters: s1AStar.metrics.pathLengthMeters,
      pathNodeCount: s1AStar.nodeIds.length,
      success: s1AStar.success,
    },
    dijkstra: {
      executionTimeMs: s1Dijk.metrics.executionTimeMs,
      nodesVisited: s1Dijk.metrics.nodesVisited,
      edgesEvaluated: s1Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s1Dijk.metrics.pathLengthMeters,
      pathNodeCount: s1Dijk.nodeIds.length,
      success: s1Dijk.success,
    },
    costEquivalent: Math.abs(s1AStar.metrics.pathLengthMeters - s1Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Standard cross-campus diagonal routing with multiple plaza branches.',
  });

  // 2. Real Campus Scenario 2: Admin -> Sports Arena
  const s2AStar = astar.findPath(campusGraph, 'node-admin-bld', 'node-sports-g0');
  const s2Dijk = dijkstra.findPath(campusGraph, 'node-admin-bld', 'node-sports-g0');
  scenarios.push({
    name: 'Campus Route: Admin Block ➔ Sports Arena',
    graphSize: { nodes: campusGraph.nodes.length, edges: campusGraph.edges.length },
    startNodeId: 'node-admin-bld',
    destNodeId: 'node-sports-g0',
    astar: {
      executionTimeMs: s2AStar.metrics.executionTimeMs,
      nodesVisited: s2AStar.metrics.nodesVisited,
      edgesEvaluated: s2AStar.metrics.edgesEvaluated,
      pathLengthMeters: s2AStar.metrics.pathLengthMeters,
      pathNodeCount: s2AStar.nodeIds.length,
      success: s2AStar.success,
    },
    dijkstra: {
      executionTimeMs: s2Dijk.metrics.executionTimeMs,
      nodesVisited: s2Dijk.metrics.nodesVisited,
      edgesEvaluated: s2Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s2Dijk.metrics.pathLengthMeters,
      pathNodeCount: s2Dijk.nodeIds.length,
      success: s2Dijk.success,
    },
    costEquivalent: Math.abs(s2AStar.metrics.pathLengthMeters - s2Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Long diagonal traversal testing heuristic pruning.',
  });

  // 3. Real Campus Scenario 3: CSE 1st Floor (Elevator/Stairs) -> Health Center
  const s3AStar = astar.findPath(campusGraph, 'node-cse-fl1', 'node-health-g0');
  const s3Dijk = dijkstra.findPath(campusGraph, 'node-cse-fl1', 'node-health-g0');
  scenarios.push({
    name: 'Campus Route: CSE 1st Floor ➔ Health Clinic',
    graphSize: { nodes: campusGraph.nodes.length, edges: campusGraph.edges.length },
    startNodeId: 'node-cse-fl1',
    destNodeId: 'node-health-g0',
    astar: {
      executionTimeMs: s3AStar.metrics.executionTimeMs,
      nodesVisited: s3AStar.metrics.nodesVisited,
      edgesEvaluated: s3AStar.metrics.edgesEvaluated,
      pathLengthMeters: s3AStar.metrics.pathLengthMeters,
      pathNodeCount: s3AStar.nodeIds.length,
      success: s3AStar.success,
    },
    dijkstra: {
      executionTimeMs: s3Dijk.metrics.executionTimeMs,
      nodesVisited: s3Dijk.metrics.nodesVisited,
      edgesEvaluated: s3Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s3Dijk.metrics.pathLengthMeters,
      pathNodeCount: s3Dijk.nodeIds.length,
      success: s3Dijk.success,
    },
    costEquivalent: Math.abs(s3AStar.metrics.pathLengthMeters - s3Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Multi-floor vertical transition through elevator/stairs.',
  });

  // 4. Synthetic Small Graph: 20 nodes (4 x 5 grid)
  const smallData = generateSyntheticGridGraph(4, 5);
  const smallGraph = buildNavigationGraph(smallData.nodes, smallData.edges);
  const s4AStar = astar.findPath(smallGraph, 'node-0-0', 'node-3-4');
  const s4Dijk = dijkstra.findPath(smallGraph, 'node-0-0', 'node-3-4');
  scenarios.push({
    name: 'Synthetic Small Testbed (20 Nodes / 31 Edges)',
    graphSize: { nodes: 20, edges: smallData.edges.length },
    startNodeId: 'node-0-0',
    destNodeId: 'node-3-4',
    astar: {
      executionTimeMs: s4AStar.metrics.executionTimeMs,
      nodesVisited: s4AStar.metrics.nodesVisited,
      edgesEvaluated: s4AStar.metrics.edgesEvaluated,
      pathLengthMeters: s4AStar.metrics.pathLengthMeters,
      pathNodeCount: s4AStar.nodeIds.length,
      success: s4AStar.success,
    },
    dijkstra: {
      executionTimeMs: s4Dijk.metrics.executionTimeMs,
      nodesVisited: s4Dijk.metrics.nodesVisited,
      edgesEvaluated: s4Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s4Dijk.metrics.pathLengthMeters,
      pathNodeCount: s4Dijk.nodeIds.length,
      success: s4Dijk.success,
    },
    costEquivalent: Math.abs(s4AStar.metrics.pathLengthMeters - s4Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Small-scale baseline grid verification.',
  });

  // 5. Synthetic Medium Graph: 100 nodes (10 x 10 grid)
  const medData = generateSyntheticGridGraph(10, 10);
  const medGraph = buildNavigationGraph(medData.nodes, medData.edges);
  const s5AStar = astar.findPath(medGraph, 'node-0-0', 'node-9-9');
  const s5Dijk = dijkstra.findPath(medGraph, 'node-0-0', 'node-9-9');
  scenarios.push({
    name: 'Synthetic Medium Testbed (100 Nodes / 180 Edges)',
    graphSize: { nodes: 100, edges: medData.edges.length },
    startNodeId: 'node-0-0',
    destNodeId: 'node-9-9',
    astar: {
      executionTimeMs: s5AStar.metrics.executionTimeMs,
      nodesVisited: s5AStar.metrics.nodesVisited,
      edgesEvaluated: s5AStar.metrics.edgesEvaluated,
      pathLengthMeters: s5AStar.metrics.pathLengthMeters,
      pathNodeCount: s5AStar.nodeIds.length,
      success: s5AStar.success,
    },
    dijkstra: {
      executionTimeMs: s5Dijk.metrics.executionTimeMs,
      nodesVisited: s5Dijk.metrics.nodesVisited,
      edgesEvaluated: s5Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s5Dijk.metrics.pathLengthMeters,
      pathNodeCount: s5Dijk.nodeIds.length,
      success: s5Dijk.success,
    },
    costEquivalent: Math.abs(s5AStar.metrics.pathLengthMeters - s5Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Medium grid: A* heuristic significantly reduces closed set expansions.',
  });

  // 6. Synthetic Large Graph: 500 nodes (20 x 25 grid)
  const largeData = generateSyntheticGridGraph(20, 25);
  const largeGraph = buildNavigationGraph(largeData.nodes, largeData.edges);
  const s6AStar = astar.findPath(largeGraph, 'node-0-0', 'node-19-24');
  const s6Dijk = dijkstra.findPath(largeGraph, 'node-0-0', 'node-19-24');
  scenarios.push({
    name: 'Synthetic Large Testbed (500 Nodes / 950 Edges)',
    graphSize: { nodes: 500, edges: largeData.edges.length },
    startNodeId: 'node-0-0',
    destNodeId: 'node-19-24',
    astar: {
      executionTimeMs: s6AStar.metrics.executionTimeMs,
      nodesVisited: s6AStar.metrics.nodesVisited,
      edgesEvaluated: s6AStar.metrics.edgesEvaluated,
      pathLengthMeters: s6AStar.metrics.pathLengthMeters,
      pathNodeCount: s6AStar.nodeIds.length,
      success: s6AStar.success,
    },
    dijkstra: {
      executionTimeMs: s6Dijk.metrics.executionTimeMs,
      nodesVisited: s6Dijk.metrics.nodesVisited,
      edgesEvaluated: s6Dijk.metrics.edgesEvaluated,
      pathLengthMeters: s6Dijk.metrics.pathLengthMeters,
      pathNodeCount: s6Dijk.nodeIds.length,
      success: s6Dijk.success,
    },
    costEquivalent: Math.abs(s6AStar.metrics.pathLengthMeters - s6Dijk.metrics.pathLengthMeters) < 0.1,
    notes: 'Large campus stress test demonstrating O((V+E) log V) heap efficiency.',
  });

  const allEquivalent = scenarios.every((s) => s.costEquivalent);
  const totalVisitedAStar = scenarios.reduce((sum, s) => sum + s.astar.nodesVisited, 0);
  const totalVisitedDijkstra = scenarios.reduce((sum, s) => sum + s.dijkstra.nodesVisited, 0);
  const reductionRatio = totalVisitedDijkstra > 0 ? ((totalVisitedDijkstra - totalVisitedAStar) / totalVisitedDijkstra) * 100 : 0;

  return {
    timestamp: new Date().toISOString(),
    totalScenariosRun: scenarios.length,
    allEquivalent,
    averageSpeedupAStarPercent: Math.round(reductionRatio * 10) / 10,
    scenarios,
  };
}
