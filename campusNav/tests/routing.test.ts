import { expect, test } from 'bun:test';
import { CAMPUS_LOCATIONS } from '../src/data/locations';
import { navigationRoutingService as router } from '../src/routing/NavigationRoutingService';

test('A* and Dijkstra agree on the distance between each pair of demo locations', async () => {
  for (const origin of CAMPUS_LOCATIONS) {
    for (const destination of CAMPUS_LOCATIONS) {
      if (origin.id === destination.id) continue;
      const { astar, dijkstra } = await router.compareAlgorithms(origin.id, destination.id);
      expect(astar.success && dijkstra.success).toBe(true);
      expect(astar.distanceMeters).toBeGreaterThan(0);
      expect(astar.distanceMeters).toBe(dijkstra.distanceMeters);
    }
  }
});

test('the step-free route to the first-floor CSE destination uses the elevator', async () => {
  const route = await router.calculateRoute('loc-main-gate', 'loc-cse-block', {
    wheelchairAccessibleOnly: true,
  });
  expect(route.success).toBe(true);
  expect(route.hasElevators).toBe(true);
  expect(route.hasStairs).toBe(false);
});
