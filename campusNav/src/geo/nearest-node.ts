import type { NavigationNode } from '../graph/NavigationGraph';
import { euclideanDistanceMeters } from './distance';

/**
 * Finds the closest navigation node in the graph to a given (x, y) campus percentage coordinate.
 */
export function findNearestNode(
  point: { x: number; y: number; floor?: number },
  nodes: NavigationNode[]
): NavigationNode | null {
  if (nodes.length === 0) return null;

  let closestNode: NavigationNode | null = null;
  let minDistance = Infinity;

  const targetFloor = point.floor ?? 0;

  // First pass: try matching floor
  for (const node of nodes) {
    if (node.floor === targetFloor) {
      const dist = euclideanDistanceMeters(point.x, point.y, node.x, node.y);
      if (dist < minDistance) {
        minDistance = dist;
        closestNode = node;
      }
    }
  }

  // Second pass fallback if no node found on exact floor
  if (!closestNode) {
    for (const node of nodes) {
      const dist = euclideanDistanceMeters(point.x, point.y, node.x, node.y);
      if (dist < minDistance) {
        minDistance = dist;
        closestNode = node;
      }
    }
  }

  return closestNode;
}
