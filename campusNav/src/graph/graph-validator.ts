import type { NavigationNode, NavigationEdge, GraphValidationResult } from './NavigationGraph';

/**
 * Validates integrity of navigation graph nodes and edges.
 */
export function validateGraph(
  nodes: NavigationNode[],
  edges: NavigationEdge[]
): GraphValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!nodes || nodes.length === 0) {
    errors.push('Graph contains no nodes.');
    return { isValid: false, errors, warnings };
  }

  const nodeMap = new Map<string, NavigationNode>();
  for (const node of nodes) {
    if (!node.id) {
      errors.push('Encountered node without an ID.');
      continue;
    }
    if (nodeMap.has(node.id)) {
      errors.push(`Duplicate node ID detected: "${node.id}".`);
    }
    if (typeof node.x !== 'number' || typeof node.y !== 'number' || isNaN(node.x) || isNaN(node.y)) {
      errors.push(`Node "${node.id}" has invalid (x, y) coordinates.`);
    }
    nodeMap.set(node.id, node);
  }

  if (!edges || edges.length === 0) {
    warnings.push('Graph has nodes but no edges.');
  } else {
    const edgeIds = new Set<string>();
    for (const edge of edges) {
      if (!edge.id) {
        errors.push('Encountered edge without an ID.');
        continue;
      }
      if (edgeIds.has(edge.id)) {
        warnings.push(`Duplicate edge ID: "${edge.id}".`);
      }
      edgeIds.add(edge.id);

      if (!nodeMap.has(edge.from)) {
        errors.push(`Edge "${edge.id}" references missing source node: "${edge.from}".`);
      }
      if (!nodeMap.has(edge.to)) {
        errors.push(`Edge "${edge.id}" references missing target node: "${edge.to}".`);
      }
      if (typeof edge.distanceMeters !== 'number' || isNaN(edge.distanceMeters)) {
        errors.push(`Edge "${edge.id}" has non-numeric distance.`);
      } else if (edge.distanceMeters < 0) {
        errors.push(`Edge "${edge.id}" has negative weight (${edge.distanceMeters}m). Negative edge weights are invalid.`);
      } else if (edge.distanceMeters === 0 && edge.from !== edge.to) {
        warnings.push(`Edge "${edge.id}" has 0 distance between distinct nodes.`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
