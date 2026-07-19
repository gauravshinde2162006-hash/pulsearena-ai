/**
 * PulseArena AI — Stadium Graph
 * 
 * Weighted graph using Map<nodeId, Map<neighborId, weights>> for O(1) lookups.
 * Models MetLife Stadium topology: gates, sections, facilities, exits.
 * 
 * ~150 nodes, ~400 edges.
 */

export class StadiumGraph {
  constructor() {
    // Adjacency: Map<nodeId, Map<neighborId, EdgeWeights>>
    this.adjacency = new Map();

    // Node metadata: Map<nodeId, NodeData>
    this.nodes = new Map();

    // Type index: Map<nodeType, Set<nodeId>> for O(1) "give me all gates"
    this.typeIndex = new Map();

    // Version counter — incremented on structural changes (for LRU cache invalidation)
    this.version = 0;
  }

  /**
   * Add a node to the graph.
   * @param {string} id - Unique node identifier
   * @param {string} type - Node type (gate, section, facility, exit, special)
   * @param {{x: number, y: number}} position - World coordinates
   * @param {Object} metadata - Additional node data
   */
  addNode(id, type, position, metadata = {}) {
    this.nodes.set(id, { id, type, position, metadata });

    if (!this.adjacency.has(id)) {
      this.adjacency.set(id, new Map());
    }

    // Type index
    if (!this.typeIndex.has(type)) {
      this.typeIndex.set(type, new Set());
    }
    this.typeIndex.get(type).add(id);
  }

  /**
   * Add a bidirectional edge between two nodes.
   * @param {string} from - Source node ID
   * @param {string} to - Target node ID
   * @param {Object} weights - Edge weight factors
   * @param {number} weights.distance - Walking distance in meters
   * @param {number} weights.crowdFactor - Crowd density multiplier (0–1, 0 = empty)
   * @param {number} weights.accessibility - Accessibility score (0–1, 1 = fully accessible)
   * @param {number} weights.familyFriendly - Family-friendliness (0–1)
   * @param {boolean} weights.emergency - Whether this edge allows emergency traffic
   */
  addEdge(from, to, weights = {}) {
    const defaultWeights = {
      distance: 50,
      crowdFactor: 0.3,
      accessibility: 1.0,
      familyFriendly: 0.8,
      emergency: true,
      ...weights
    };

    // Ensure both nodes exist in adjacency
    if (!this.adjacency.has(from)) this.adjacency.set(from, new Map());
    if (!this.adjacency.has(to)) this.adjacency.set(to, new Map());

    // Bidirectional
    this.adjacency.get(from).set(to, { ...defaultWeights });
    this.adjacency.get(to).set(from, { ...defaultWeights });
    this.version++;
  }

  /**
   * Get all neighbors of a node.
   * @param {string} nodeId
   * @returns {Map<string, Object>|null} Map<neighborId, weights>
   * Complexity: O(1)
   */
  getNeighbors(nodeId) {
    return this.adjacency.get(nodeId) || null;
  }

  /**
   * Get edge weight between two nodes.
   * @param {string} from
   * @param {string} to
   * @returns {Object|null} Edge weights
   * Complexity: O(1) — nested Map.get
   */
  getEdgeWeight(from, to) {
    const neighbors = this.adjacency.get(from);
    if (!neighbors) return null;
    return neighbors.get(to) || null;
  }

  /**
   * Update a specific weight factor on an edge.
   * @param {string} from
   * @param {string} to
   * @param {string} factor - Weight key to update
   * @param {*} value - New value
   * Complexity: O(1)
   */
  updateEdgeWeight(from, to, factor, value) {
    const forwardEdge = this.adjacency.get(from)?.get(to);
    const backwardEdge = this.adjacency.get(to)?.get(from);

    if (forwardEdge) forwardEdge[factor] = value;
    if (backwardEdge) backwardEdge[factor] = value;
    this.version++;
  }

  /**
   * Remove an edge (for emergency blockages).
   * @param {string} from
   * @param {string} to
   * Complexity: O(1)
   */
  removeEdge(from, to) {
    this.adjacency.get(from)?.delete(to);
    this.adjacency.get(to)?.delete(from);
    this.version++;
  }

  /**
   * Restore a removed edge.
   * @param {string} from
   * @param {string} to
   * @param {Object} weights
   */
  restoreEdge(from, to, weights) {
    this.addEdge(from, to, weights);
  }

  /**
   * Get a node by ID.
   * @param {string} id
   * @returns {Object|null}
   * Complexity: O(1)
   */
  getNode(id) {
    return this.nodes.get(id) || null;
  }

  /**
   * Get all nodes of a specific type.
   * @param {string} type
   * @returns {Array<Object>}
   * Complexity: O(k) where k = nodes of that type
   */
  getNodesByType(type) {
    const ids = this.typeIndex.get(type);
    if (!ids) return [];
    return [...ids].map(id => this.nodes.get(id)).filter(Boolean);
  }

  /**
   * Get all node IDs.
   * @returns {string[]}
   */
  getAllNodeIds() {
    return [...this.nodes.keys()];
  }

  /**
   * Get the total number of nodes.
   * @returns {number}
   */
  get nodeCount() {
    return this.nodes.size;
  }

  /**
   * Get the total number of edges.
   * @returns {number}
   */
  get edgeCount() {
    let count = 0;
    for (const neighbors of this.adjacency.values()) {
      count += neighbors.size;
    }
    return count / 2; // Bidirectional
  }

  /**
   * Calculate euclidean distance between two nodes.
   * @param {string} nodeA
   * @param {string} nodeB
   * @returns {number}
   */
  euclideanDistance(nodeA, nodeB) {
    const a = this.nodes.get(nodeA);
    const b = this.nodes.get(nodeB);
    if (!a || !b) return Infinity;

    const dx = a.position.x - b.position.x;
    const dy = a.position.y - b.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Precompute all-pairs euclidean distance table.
   * @returns {Map<string, Map<string, number>>}
   */
  precomputeDistances() {
    const distances = new Map();
    const nodeIds = this.getAllNodeIds();

    for (const a of nodeIds) {
      const row = new Map();
      for (const b of nodeIds) {
        row.set(b, this.euclideanDistance(a, b));
      }
      distances.set(a, row);
    }

    return distances;
  }

  /**
   * Create a serializable snapshot for Worker transfer.
   * @returns {Object}
   */
  snapshot() {
    const adj = {};
    for (const [nodeId, neighbors] of this.adjacency) {
      adj[nodeId] = {};
      for (const [neighborId, weights] of neighbors) {
        adj[nodeId][neighborId] = { ...weights };
      }
    }

    const nodeData = {};
    for (const [id, data] of this.nodes) {
      nodeData[id] = { ...data, position: { ...data.position } };
    }

    return { adjacency: adj, nodes: nodeData, version: this.version };
  }

  /**
   * Compute effective edge cost for a given route type.
   * @param {string} from
   * @param {string} to
   * @param {string} routeType - 'fastest'|'safest'|'wheelchair'|'family'|'emergency'
   * @returns {number}
   */
  getEffectiveCost(from, to, routeType = 'fastest') {
    const edge = this.getEdgeWeight(from, to);
    if (!edge) return Infinity;

    switch (routeType) {
      case 'fastest':
        return edge.distance * (1 + edge.crowdFactor);

      case 'safest':
        return edge.distance * (1 + edge.crowdFactor * 2);

      case 'wheelchair':
        if (edge.accessibility < 0.3) return Infinity; // Not accessible
        return edge.distance * (1 / (edge.accessibility + 0.01));

      case 'family':
        return edge.distance * (1 + (1 - edge.familyFriendly));

      case 'emergency':
        if (!edge.emergency) return Infinity; // Blocked
        return edge.distance; // Pure distance, ignore crowd

      default:
        return edge.distance;
    }
  }
}
