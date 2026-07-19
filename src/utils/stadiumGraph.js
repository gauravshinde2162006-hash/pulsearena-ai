import { TWIN_ZONES, GET_ZONE_CENTER } from '../data/stadiumTwin';

// Calculate Euclidean distance between two points
function distance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

// Build an implicit graph where each zone is connected to its 3 closest neighbors
const getNeighbors = (zoneId) => {
  const currentZone = TWIN_ZONES.find(z => z.id === zoneId);
  if (!currentZone) return [];
  const currentCenter = GET_ZONE_CENTER(currentZone.d);

  // Exclude the field from pathfinding
  const navigableZones = TWIN_ZONES.filter(z => z.id !== zoneId && z.id !== 'field');
  
  const distances = navigableZones.map(z => ({
    id: z.id,
    dist: distance(currentCenter, GET_ZONE_CENTER(z.d))
  }));

  // Sort by distance and return top 3 closest zones as neighbors
  distances.sort((a, b) => a.dist - b.dist);
  return distances.slice(0, 3).map(d => d.id);
};

// Simple BFS / A* hybrid to find shortest path based on spatial distance
export function findShortestPath(startId, endId) {
  if (startId === endId) return [startId];
  
  const queue = [{ id: startId, path: [startId] }];
  const visited = new Set([startId]);

  while (queue.length > 0) {
    const current = queue.shift(); // BFS approach
    
    if (current.id === endId) {
      return current.path;
    }

    const neighbors = getNeighbors(current.id);
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push({
          id: neighborId,
          path: [...current.path, neighborId]
        });
      }
    }
  }

  // Fallback: If no path found (disconnected graph), just draw a straight line
  return [startId, endId];
}
