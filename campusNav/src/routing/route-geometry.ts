import type { NavigationGraph } from '../graph/NavigationGraph';
import type { GeoJSONLineString } from './types';

export interface RouteGeometryResult {
  geometry: GeoJSONLineString;
  pathPoints: Array<{ x: number; y: number }>;
}

/**
 * Constructs coordinate points and GeoJSON LineString geometry following the exact sequence of path nodes.
 */
export function buildRouteGeometry(
  nodeIds: string[],
  graph: NavigationGraph
): RouteGeometryResult {
  const pathPoints: Array<{ x: number; y: number }> = [];
  const geoCoordinates: Array<[number, number]> = [];

  for (const nodeId of nodeIds) {
    const node = graph.nodeMap.get(nodeId);
    if (node) {
      pathPoints.push({ x: node.x, y: node.y });
      if (typeof node.lng === 'number' && typeof node.lat === 'number') {
        geoCoordinates.push([node.lng, node.lat]);
      } else {
        // Fallback to normalized percentage coordinates
        geoCoordinates.push([node.x, node.y]);
      }
    }
  }

  return {
    geometry: {
      type: 'LineString',
      coordinates: geoCoordinates,
    },
    pathPoints,
  };
}
