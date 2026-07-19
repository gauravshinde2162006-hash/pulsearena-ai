/**
 * PulseArena AI — Event Timeline
 * 
 * Tracks cascading event chains to visualize how one event
 * triggers a chain of agent responses. Forms a tree of cause-and-effect.
 * 
 * Memory bounded by pruning resolved chains older than 5 minutes.
 */

export class EventTimeline {
  constructor() {
    // All events: Map<eventId, TimelineEvent>
    this.events = new Map();

    // Root events (no parent)
    this.rootEvents = new Set();

    // Children index: Map<parentId, Set<childId>>
    this.childIndex = new Map();

    // Active (unresolved) chains: Map<rootEventId, chainMetadata>
    this.activeChains = new Map();

    // Config
    this.pruneAfterMs = 5 * 60 * 1000; // 5 minutes
    this._lastPrune = Date.now();
    this._pruneInterval = 30000; // Check every 30 seconds
  }

  /**
   * Add an event to the timeline.
   * @param {Object} event
   * @param {string} event.id - Unique event ID (from EventBus)
   * @param {string} event.type - Event type
   * @param {number} event.timestamp
   * @param {string} event.sourceAgent - Which agent produced this
   * @param {string} event.description - Human-readable description
   * @param {string|null} parentEventId - ID of the event that caused this one
   * @returns {Object} The timeline event
   * Complexity: O(1)
   */
  addEvent({ id, type, timestamp, sourceAgent, description }, parentEventId = null) {
    const depth = parentEventId ? (this.events.get(parentEventId)?.depth ?? 0) + 1 : 0;

    const timelineEvent = {
      id,
      type,
      timestamp: timestamp || Date.now(),
      parentEventId,
      sourceAgent: sourceAgent || 'System',
      description: description || type,
      depth,
      resolved: false,
      resolvedAt: null
    };

    this.events.set(id, timelineEvent);

    if (parentEventId) {
      if (!this.childIndex.has(parentEventId)) {
        this.childIndex.set(parentEventId, new Set());
      }
      this.childIndex.get(parentEventId).add(id);
    } else {
      // Root event
      this.rootEvents.add(id);
      this.activeChains.set(id, {
        startedAt: timelineEvent.timestamp,
        eventCount: 1,
        maxDepth: 0,
        lastUpdate: timelineEvent.timestamp
      });
    }

    // Update chain metadata
    const rootId = this._findRoot(id);
    if (rootId && this.activeChains.has(rootId)) {
      const chain = this.activeChains.get(rootId);
      chain.eventCount++;
      chain.maxDepth = Math.max(chain.maxDepth, depth);
      chain.lastUpdate = timelineEvent.timestamp;
    }

    // Periodic pruning
    this._maybePrune();

    return timelineEvent;
  }

  /**
   * Mark an event as resolved.
   * @param {string} eventId
   * Complexity: O(1)
   */
  resolveEvent(eventId) {
    const event = this.events.get(eventId);
    if (event) {
      event.resolved = true;
      event.resolvedAt = Date.now();

      // Check if entire chain is resolved
      const rootId = this._findRoot(eventId);
      if (rootId && this._isChainResolved(rootId)) {
        this.activeChains.delete(rootId);
      }
    }
  }

  /**
   * Get the full event chain starting from a root event.
   * @param {string} rootEventId
   * @returns {Object[]} Tree of events (flat array with depth info)
   * Complexity: O(chain size)
   */
  getChain(rootEventId) {
    const chain = [];
    this._traverseChain(rootEventId, chain);
    return chain;
  }

  /**
   * Get all active (unresolved) event chains.
   * @returns {Array<{rootEvent, metadata, events}>}
   */
  getActiveChains() {
    const chains = [];
    for (const [rootId, metadata] of this.activeChains) {
      const rootEvent = this.events.get(rootId);
      if (!rootEvent) continue;

      chains.push({
        rootEvent,
        metadata,
        events: this.getChain(rootId)
      });
    }

    // Sort by most recent first
    chains.sort((a, b) => b.rootEvent.timestamp - a.rootEvent.timestamp);
    return chains;
  }

  /**
   * Get recent events (across all chains).
   * @param {number} count
   * @returns {Object[]}
   */
  getRecentEvents(count = 20) {
    const all = [...this.events.values()];
    all.sort((a, b) => b.timestamp - a.timestamp);
    return all.slice(0, count);
  }

  /**
   * Get direct children of an event.
   * @param {string} eventId
   * @returns {Object[]}
   */
  getChildren(eventId) {
    const childIds = this.childIndex.get(eventId);
    if (!childIds) return [];
    return [...childIds].map(id => this.events.get(id)).filter(Boolean);
  }

  /**
   * Get total event count.
   */
  get size() {
    return this.events.size;
  }

  /**
   * Get number of active chains.
   */
  get activeChainsCount() {
    return this.activeChains.size;
  }

  /**
   * Clear all events.
   */
  clear() {
    this.events.clear();
    this.rootEvents.clear();
    this.childIndex.clear();
    this.activeChains.clear();
  }

  // ---- Internal methods ----

  _findRoot(eventId) {
    let current = eventId;
    let safety = 100; // Prevent infinite loops
    while (safety-- > 0) {
      const event = this.events.get(current);
      if (!event || !event.parentEventId) return current;
      current = event.parentEventId;
    }
    return current;
  }

  _traverseChain(eventId, result) {
    const event = this.events.get(eventId);
    if (!event) return;

    result.push(event);

    const children = this.childIndex.get(eventId);
    if (children) {
      // Sort children by timestamp
      const sorted = [...children]
        .map(id => this.events.get(id))
        .filter(Boolean)
        .sort((a, b) => a.timestamp - b.timestamp);

      for (const child of sorted) {
        this._traverseChain(child.id, result);
      }
    }
  }

  _isChainResolved(rootId) {
    const root = this.events.get(rootId);
    if (!root || !root.resolved) return false;

    const children = this.childIndex.get(rootId);
    if (!children) return true;

    for (const childId of children) {
      if (!this._isChainResolved(childId)) return false;
    }
    return true;
  }

  _maybePrune() {
    const now = Date.now();
    if (now - this._lastPrune < this._pruneInterval) return;
    this._lastPrune = now;

    // Prune resolved chains older than 5 minutes
    const cutoff = now - this.pruneAfterMs;
    const toRemove = [];

    for (const rootId of this.rootEvents) {
      const root = this.events.get(rootId);
      if (!root) {
        toRemove.push(rootId);
        continue;
      }

      if (root.resolved && root.resolvedAt && root.resolvedAt < cutoff) {
        toRemove.push(rootId);
      } else if (root.timestamp < cutoff && !this.activeChains.has(rootId)) {
        toRemove.push(rootId);
      }
    }

    for (const rootId of toRemove) {
      this._pruneChain(rootId);
    }
  }

  _pruneChain(rootId) {
    const chain = [];
    this._traverseChain(rootId, chain);

    for (const event of chain) {
      this.events.delete(event.id);
      this.childIndex.delete(event.id);
    }
    this.rootEvents.delete(rootId);
    this.activeChains.delete(rootId);
  }
}
