/**
 * CampusNav Routing Cost Provider
 * Bridges A* and Dijkstra algorithms with Accessibility Rules and Graph Models.
 */
import type {
  NavigationEdge,
  RoutingProfile,
  RoutePreferences,
} from './types';
import {
  AccessibilityRuleEngine,
  defaultAccessibilityRuleEngine,
} from './accessibility-rules';

export interface RoutingCostProvider {
  isTraversable(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): boolean;

  getCost(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): number;
}

export class CampusRoutingCostProvider implements RoutingCostProvider {
  private ruleEngine: AccessibilityRuleEngine;

  constructor(ruleEngine: AccessibilityRuleEngine = defaultAccessibilityRuleEngine) {
    this.ruleEngine = ruleEngine;
  }

  public isTraversable(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): boolean {
    return this.ruleEngine.isEdgeAllowed(edge, profile, prefs);
  }

  public getCost(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): number {
    return this.ruleEngine.getEdgeCost(edge, profile, prefs);
  }
}

export const defaultRoutingCostProvider = new CampusRoutingCostProvider();
