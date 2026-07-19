/**
 * PulseArena AI — A* Pathfinding
 * 
 * Standard A* with indexed binary heap for O(E log V) performance.
 * Supports multiple route types via adaptive heuristics.
 * Integrated with LRU cache for O(1) repeated queries.
 * 
 * Used by: Navigation Agent, Emergency Agent, Accessibility Agent.
 */

import { IndexedMinHeap } from '../algorithms/priorityQueue.js';
import { AdaptiveLRUCache } from '../algorithms/lruCache.js';

export class AStarPathfinder {
  /**
   * @param {import('./StadiumGraph.js').StadiumGraph} graph
   * @param {Map<string, Map<string, number>>} distanceTable - Precomputed distances (optional)
   */
  constructor(graph, distanceTable = null) {
    this.graph = graph;
    this.distanceTable = distanceTable;
    this.cache = new AdaptiveLRUCache({ initialCapacity: 64 });
    this._lastGraphVersion = graph.version;
  }

  /**
   * Find the shortest path from start to goal.
   * @param {string} start - Start node ID
   * @param {string} goal - Goal node ID
   * @param {string} routeType - 'fastest'|'safest'|'wheelchair'|'family'|'emergency'
   * @returns {{ path: string[], distance: number, nodesExplored: number, cached: boolean }|null}
   * Complexity: O(E log V) with indexed heap
   */
  findPath(start, goal, routeType = 'fastest') {
    // Check cache first
    this._checkCacheInvalidation();
    const cacheKey = `${start}:${goal}:${routeType}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    // Validate start and goal
    if (!this.graph.getNode(start) || !this.graph.getNode(goal)) {
      return null;
    }

    if (start === goal) {
      const result = { path: [start], distance: 0, nodesExplored: 0, cached: false };
      this.cache.put(cacheKey, result);
      return result;
    }

    const openSet = new IndexedMinHeap();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();
    let nodesExplored = 0;

    gScore.set(start, 0);
    const h = this._heuristic(start, goal, routeType);
    fScore.set(start, h);
    openSet.insert(start, h);

    while (openSet.size > 0) {
      const current = openSet.extractMin();
      const currentId = current.id;
      nodesExplored++;

      // Goal reached
      if (currentId === goal) {
        const path = this._reconstructPath(cameFrom, currentId);
        const distance = gScore.get(currentId);
        const result = { path, distance, nodesExplored, cached: false };
        this.cache.put(cacheKey, result);
        return result;
      }

      const neighbors = this.graph.getNeighbors(currentId);
      if (!neighbors) continue;

      for (const [neighborId] of neighbors) {
        const edgeCost = this._getEdgeCost(currentId, neighborId, routeType);
        if (edgeCost === Infinity) continue; // Blocked/inaccessible

        const tentativeG = (gScore.get(currentId) ?? Infinity) + edgeCost;

        if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
          cameFrom.set(neighborId, currentId);
          gScore.set(neighborId, tentativeG);
          const f = tentativeG + this._heuristic(neighborId, goal, routeType);
          fScore.set(neighborId, f);

          if (openSet.contains(neighborId)) {
            openSet.updatePriority(neighborId, f);
          } else {
            openSet.insert(neighborId, f);
          }
        }
      }
    }

    // No path found
    return null;
  }

  /**
   * Find paths from start to multiple goals (e.g., "nearest washroom").
   * Returns the best path.
   * @param {string} start
   * @param {string[]} goals
   * @param {string} routeType
   * @returns {Object|null} Best path result
   */
  findNearestPath(start, goals, routeType = 'fastest') {
    let bestResult = null;

    for (const goal of goals) {
      const result = this.findPath(start, goal, routeType);
      if (result && (!bestResult || result.distance < bestResult.distance)) {
        bestResult = result;
      }
    }

    return bestResult;
  }

  /**
   * Invalidate cache entries involving specific nodes.
   * @param {string[]} dirtyNodes - Node IDs whose routes may have changed
   */
  invalidateRoutes(dirtyNodes) {
    const dirtySet = new Set(dirtyNodes);
    this.cache.invalidateWhere(key => {
      const parts = key.split(':');
      return dirtySet.has(parts[0]) || dirtySet.has(parts[1]);
    });
  }

  /**
   * Flush entire path cache.
   */
  flushCache() {
    this.cache.flush();
  }

  /**
   * Get cache statistics.
   */
  get cacheStats() {
    return this.cache.stats;
  }

  // ---- Internal methods ----

  /**
   * Get cost for an edge, can be overridden by subclasses.
   */
  _getEdgeCost(from, to, routeType) {
    return this.graph.getEffectiveCost(from, to, routeType);
  }

  /**
   * Adaptive heuristic based on route type.
   */
  _heuristic(nodeId, goalId, routeType) {
    // Use precomputed distance if available
    const baseDist = this.distanceTable
      ? (this.distanceTable.get(nodeId)?.get(goalId) ?? this.graph.euclideanDistance(nodeId, goalId))
      : this.graph.euclideanDistance(nodeId, goalId);

    const _node = this.graph.getNode(nodeId);

    switch (routeType) {
      case 'fastest':
        return baseDist;

      case 'safest': {
        const neighbors = this.graph.getNeighbors(nodeId);
        let avgCrowd = 0.3;
        if (neighbors && neighbors.size > 0) {
          let total = 0;
          for (const [, w] of neighbors) total += w.crowdFactor;
          avgCrowd = total / neighbors.size;
        }
        return baseDist * (1 + avgCrowd);
      }

      case 'wheelchair': {
        const neighbors = this.graph.getNeighbors(nodeId);
        let avgAccess = 1.0;
        if (neighbors && neighbors.size > 0) {
          let total = 0;
          for (const [, w] of neighbors) total += w.accessibility;
          avgAccess = total / neighbors.size;
        }
        return baseDist * (1 / (avgAccess + 0.01));
      }

      case 'family': {
        const neighbors = this.graph.getNeighbors(nodeId);
        let avgFamily = 0.8;
        if (neighbors && neighbors.size > 0) {
          let total = 0;
          for (const [, w] of neighbors) total += w.familyFriendly;
          avgFamily = total / neighbors.size;
        }
        return baseDist * (1 + (1 - avgFamily));
      }

      case 'emergency':
        return baseDist; // Pure distance

      default:
        return baseDist;
    }
  }

  /**
   * Reconstruct path from cameFrom map.
   */
  _reconstructPath(cameFrom, current) {
    const path = [current];
    while (cameFrom.has(current)) {
      current = cameFrom.get(current);
      path.unshift(current);
    }
    return path;
  }

  /**
   * Check if graph structure changed — invalidate cache if so.
   */
  _checkCacheInvalidation() {
    if (this.graph.version !== this._lastGraphVersion) {
      this.cache.flush();
      this._lastGraphVersion = this.graph.version;
    }
  }
}

/**
 * Bidirectional A* — searches from both start and goal simultaneously.
 * Halves the effective search space: O(b^(d/2)) instead of O(b^d).
 * 
 * Used for: Long routes (≥ 30 nodes).
 */
export class BidirectionalAStarPathfinder extends AStarPathfinder {
  findPath(start, goal, routeType = 'fastest') {
    // Check cache
    this._checkCacheInvalidation();
    const cacheKey = `bi:${start}:${goal}:${routeType}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return { ...cached, cached: true };

    if (!this.graph.getNode(start) || !this.graph.getNode(goal)) return null;
    if (start === goal) {
      const result = { path: [start], distance: 0, nodesExplored: 0, cached: false };
      this.cache.put(cacheKey, result);
      return result;
    }

    // Forward search
    const openForward = new IndexedMinHeap();
    const gForward = new Map();
    const cameFromForward = new Map();
    gForward.set(start, 0);
    openForward.insert(start, this._heuristic(start, goal, routeType));

    // Backward search
    const openBackward = new IndexedMinHeap();
    const gBackward = new Map();
    const cameFromBackward = new Map();
    gBackward.set(goal, 0);
    openBackward.insert(goal, this._heuristic(goal, start, routeType));

    const closedForward = new Set();
    const closedBackward = new Set();

    let bestCost = Infinity;
    let meetingNode = null;
    let nodesExplored = 0;

    while (openForward.size > 0 && openBackward.size > 0) {
      // Termination: both open sets' minimum f > best known path
      const fMinForward = openForward.peek()?.priority ?? Infinity;
      const fMinBackward = openBackward.peek()?.priority ?? Infinity;
      if (fMinForward + fMinBackward >= bestCost) break;

      // Expand the smaller frontier
      if (openForward.size <= openBackward.size) {
        const node = openForward.extractMin();
        closedForward.add(node.id);
        nodesExplored++;

        // Check meeting
        if (closedBackward.has(node.id)) {
          const cost = (gForward.get(node.id) ?? Infinity) + (gBackward.get(node.id) ?? Infinity);
          if (cost < bestCost) {
            bestCost = cost;
            meetingNode = node.id;
          }
        }

        // Expand forward
        const neighbors = this.graph.getNeighbors(node.id);
        if (neighbors) {
          for (const [neighborId] of neighbors) {
            if (closedForward.has(neighborId)) continue;
            const edgeCost = this._getEdgeCost(node.id, neighborId, routeType);
            if (edgeCost === Infinity) continue;

            const tentativeG = (gForward.get(node.id) ?? Infinity) + edgeCost;
            if (tentativeG < (gForward.get(neighborId) ?? Infinity)) {
              gForward.set(neighborId, tentativeG);
              cameFromForward.set(neighborId, node.id);
              const f = tentativeG + this._heuristic(neighborId, goal, routeType);

              if (openForward.contains(neighborId)) {
                openForward.updatePriority(neighborId, f);
              } else {
                openForward.insert(neighborId, f);
              }

              // Check if backward has reached this node
              if (gBackward.has(neighborId)) {
                const totalCost = tentativeG + gBackward.get(neighborId);
                if (totalCost < bestCost) {
                  bestCost = totalCost;
                  meetingNode = neighborId;
                }
              }
            }
          }
        }
      } else {
        // Expand backward
        const node = openBackward.extractMin();
        closedBackward.add(node.id);
        nodesExplored++;

        if (closedForward.has(node.id)) {
          const cost = (gForward.get(node.id) ?? Infinity) + (gBackward.get(node.id) ?? Infinity);
          if (cost < bestCost) {
            bestCost = cost;
            meetingNode = node.id;
          }
        }

        const neighbors = this.graph.getNeighbors(node.id);
        if (neighbors) {
          for (const [neighborId] of neighbors) {
            if (closedBackward.has(neighborId)) continue;
            const edgeCost = this._getEdgeCost(node.id, neighborId, routeType);
            if (edgeCost === Infinity) continue;

            const tentativeG = (gBackward.get(node.id) ?? Infinity) + edgeCost;
            if (tentativeG < (gBackward.get(neighborId) ?? Infinity)) {
              gBackward.set(neighborId, tentativeG);
              cameFromBackward.set(neighborId, node.id);
              const f = tentativeG + this._heuristic(neighborId, start, routeType);

              if (openBackward.contains(neighborId)) {
                openBackward.updatePriority(neighborId, f);
              } else {
                openBackward.insert(neighborId, f);
              }

              if (gForward.has(neighborId)) {
                const totalCost = gForward.get(neighborId) + tentativeG;
                if (totalCost < bestCost) {
                  bestCost = totalCost;
                  meetingNode = neighborId;
                }
              }
            }
          }
        }
      }
    }

    if (meetingNode === null) return null;

    // Reconstruct: forward path to meeting + reversed backward path from meeting
    const forwardPath = this._reconstructPath(cameFromForward, meetingNode);
    const backwardPath = this._reconstructPath(cameFromBackward, meetingNode);
    backwardPath.reverse();
    backwardPath.shift(); // Remove duplicate meeting node

    const path = [...forwardPath, ...backwardPath];
    const result = { path, distance: bestCost, nodesExplored, cached: false };
    this.cache.put(cacheKey, result);
    return result;
  }
}

/**
 * Dynamic A* — handles real-time edge removals and temporary blockages.
 * Extends A* with blocked edge tracking and TTL auto-restore.
 * 
 * Used for: Emergency rerouting.
 */
export class DynamicAStarPathfinder extends AStarPathfinder {
  constructor(graph, distanceTable = null) {
    super(graph, distanceTable);
    // Map<edgeKey, {blockedAt, ttl}>
    this.blockedEdges = new Map();
    this.dirtyNodes = new Set();
  }

  /**
   * Block an edge temporarily.
   * @param {string} from
   * @param {string} to
   * @param {number} ttl - Time to live in ms (default: 5 minutes)
   */
  blockEdge(from, to, ttl = 300000) {
    const key = `${from}:${to}`;
    const reverseKey = `${to}:${from}`;
    const now = Date.now();

    this.blockedEdges.set(key, { blockedAt: now, ttl });
    this.blockedEdges.set(reverseKey, { blockedAt: now, ttl });

    // Mark adjacent nodes as dirty
    this.dirtyNodes.add(from);
    this.dirtyNodes.add(to);

    // Invalidate routes involving these nodes
    this.invalidateRoutes([from, to]);
  }

  /**
   * Manually unblock an edge.
   * @param {string} from
   * @param {string} to
   */
  unblockEdge(from, to) {
    this.blockedEdges.delete(`${from}:${to}`);
    this.blockedEdges.delete(`${to}:${from}`);
    this.dirtyNodes.add(from);
    this.dirtyNodes.add(to);
    this.invalidateRoutes([from, to]);
  }

  /**
   * Check if an edge is currently blocked (with lazy TTL expiry).
   * @param {string} from
   * @param {string} to
   * @returns {boolean}
   * Complexity: O(1)
   */
  isEdgeBlocked(from, to) {
    const key = `${from}:${to}`;
    const block = this.blockedEdges.get(key);
    if (!block) return false;

    // Lazy TTL check
    if (Date.now() - block.blockedAt > block.ttl) {
      this.blockedEdges.delete(key);
      this.blockedEdges.delete(`${to}:${from}`);
      return false;
    }

    return true;
  }

  /**
   * Get all currently blocked edges.
   * @returns {Array<{from: string, to: string, ttlRemaining: number}>}
   */
  getBlockedEdges() {
    const now = Date.now();
    const result = [];
    const seen = new Set();

    for (const [key, block] of this.blockedEdges) {
      const remaining = block.ttl - (now - block.blockedAt);
      if (remaining <= 0) {
        this.blockedEdges.delete(key);
        continue;
      }

      const [from, to] = key.split(':');
      const canonical = from < to ? `${from}:${to}` : `${to}:${from}`;
      if (!seen.has(canonical)) {
        seen.add(canonical);
        result.push({ from, to, ttlRemaining: remaining });
      }
    }

    return result;
  }

  /**
   * Override: check blocked edges during pathfinding.
   */
  _getEdgeCost(from, to, routeType) {
    if (this.isEdgeBlocked(from, to)) return Infinity;
    return super._getEdgeCost(from, to, routeType);
  }

  /**
   * Get dirty nodes (affected by recent edge changes).
   * @returns {Set<string>}
   */
  getDirtyNodes() {
    return new Set(this.dirtyNodes);
  }

  /**
   * Clear dirty nodes after recomputation.
   */
  clearDirtyNodes() {
    this.dirtyNodes.clear();
  }

  /**
   * Unblock all edges.
   */
  unblockAll() {
    this.blockedEdges.clear();
    this.dirtyNodes.clear();
    this.flushCache();
  }
}

/**
 * Smart pathfinder that auto-selects the best algorithm.
 * - Short routes (< 30 nodes): Standard A*
 * - Long routes (≥ 30 nodes): Bidirectional A*
 * - Emergency: Dynamic A*
 */
export class SmartPathfinder {
  constructor(graph) {
    const distanceTable = graph.precomputeDistances();
    this.standard = new AStarPathfinder(graph, distanceTable);
    this.bidirectional = new BidirectionalAStarPathfinder(graph, distanceTable);
    this.dynamic = new DynamicAStarPathfinder(graph, distanceTable);
    this.graph = graph;
  }

  findPath(start, goal, routeType = 'fastest') {
    // Emergency routes use Dynamic A*
    if (routeType === 'emergency') {
      return this.dynamic.findPath(start, goal, routeType);
    }

    // Estimate path length using heuristic
    const estimatedDist = this.graph.euclideanDistance(start, goal);
    const avgEdgeLength = 50; // Average edge distance in meters
    const estimatedNodes = Math.ceil(estimatedDist / avgEdgeLength);

    // Auto-select algorithm
    if (estimatedNodes >= 30) {
      return this.bidirectional.findPath(start, goal, routeType);
    }
    return this.standard.findPath(start, goal, routeType);
  }

  blockEdge(from, to, ttl) {
    this.dynamic.blockEdge(from, to, ttl);
  }

  unblockEdge(from, to) {
    this.dynamic.unblockEdge(from, to);
  }

  getBlockedEdges() {
    return this.dynamic.getBlockedEdges();
  }

  flushAllCaches() {
    this.standard.flushCache();
    this.bidirectional.flushCache();
    this.dynamic.flushCache();
  }

  get cacheStats() {
    return {
      standard: this.standard.cacheStats,
      bidirectional: this.bidirectional.cacheStats,
      dynamic: this.dynamic.cacheStats
    };
  }
}
