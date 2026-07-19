/**
 * PulseArena AI — Adaptive LRU Cache
 * 
 * Doubly-linked list + HashMap for O(1) get/put with adaptive capacity
 * that auto-scales based on usage patterns.
 * 
 * Features:
 * - Auto-scales capacity: 64 → 128 → 256 based on hit rate
 * - Frequency-weighted eviction (LRU + LFU hybrid)
 * - O(1) get/put/invalidate/flush
 * 
 * Used by: A* path cache, Decision Engine dedup, chart data memoization.
 */

class CacheNode {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
    this.accessCount = 1;
    this.lastAccessed = Date.now();
  }
}

export class AdaptiveLRUCache {
  /**
   * @param {Object} options
   * @param {number} options.initialCapacity - Starting capacity (default: 64)
   * @param {number[]} options.tiers - Capacity tiers (default: [64, 128, 256])
   * @param {number} options.scaleUpThreshold - Hit rate below which we scale up (default: 0.6)
   * @param {number} options.scaleDownThreshold - Hit rate above which we scale down (default: 0.95)
   * @param {number} options.utilizationThreshold - Utilization below which we scale down (default: 0.4)
   * @param {number} options.windowSize - Accesses before evaluating scaling (default: 100)
   */
  constructor(options = {}) {
    const {
      initialCapacity = 64,
      tiers = [64, 128, 256],
      scaleUpThreshold = 0.6,
      scaleDownThreshold = 0.95,
      utilizationThreshold = 0.4,
      windowSize = 100
    } = options;

    this.tiers = tiers;
    this.currentTierIdx = tiers.indexOf(initialCapacity);
    if (this.currentTierIdx === -1) this.currentTierIdx = 0;
    this.capacity = tiers[this.currentTierIdx];

    this.scaleUpThreshold = scaleUpThreshold;
    this.scaleDownThreshold = scaleDownThreshold;
    this.utilizationThreshold = utilizationThreshold;
    this.windowSize = windowSize;

    // HashMap for O(1) key → node lookup
    this.map = new Map();

    // Doubly-linked list (sentinel nodes)
    this.head = new CacheNode(null, null); // Most recently used
    this.tail = new CacheNode(null, null); // Least recently used
    this.head.next = this.tail;
    this.tail.prev = this.head;

    // Metrics
    this.hits = 0;
    this.misses = 0;
    this.accesses = 0;
    this.totalHits = 0;
    this.totalMisses = 0;
  }

  /**
   * Get a value by key. Returns undefined if not found.
   * @param {string} key
   * @returns {*|undefined}
   * Complexity: O(1)
   */
  get(key) {
    this.accesses++;

    const node = this.map.get(key);
    if (!node) {
      this.misses++;
      this.totalMisses++;
      this._maybeScale();
      return undefined;
    }

    this.hits++;
    this.totalHits++;
    node.accessCount++;
    node.lastAccessed = Date.now();

    // Move to front (most recently used)
    this._remove(node);
    this._addToFront(node);

    this._maybeScale();
    return node.value;
  }

  /**
   * Put a key-value pair. Evicts if at capacity.
   * @param {string} key
   * @param {*} value
   * Complexity: O(1) amortized
   */
  put(key, value) {
    // Update existing
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      node.accessCount++;
      node.lastAccessed = Date.now();
      this._remove(node);
      this._addToFront(node);
      return;
    }

    // Evict if at capacity
    if (this.map.size >= this.capacity) {
      this._evict();
    }

    // Insert new
    const node = new CacheNode(key, value);
    this.map.set(key, node);
    this._addToFront(node);
  }

  /**
   * Invalidate a specific key.
   * @param {string} key
   * @returns {boolean} true if key existed
   * Complexity: O(1)
   */
  invalidate(key) {
    const node = this.map.get(key);
    if (!node) return false;

    this._remove(node);
    this.map.delete(key);
    return true;
  }

  /**
   * Invalidate all keys matching a predicate.
   * @param {Function} predicate - (key) => boolean
   * @returns {number} Number of invalidated entries
   */
  invalidateWhere(predicate) {
    let count = 0;
    for (const [key, node] of this.map) {
      if (predicate(key)) {
        this._remove(node);
        this.map.delete(key);
        count++;
      }
    }
    return count;
  }

  /**
   * Flush the entire cache.
   * Complexity: O(1) — reset pointers
   */
  flush() {
    this.map.clear();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  /**
   * Check if a key exists.
   * @param {string} key
   * @returns {boolean}
   * Complexity: O(1)
   */
  has(key) {
    return this.map.has(key);
  }

  /**
   * Current cache stats.
   */
  get stats() {
    const totalAccesses = this.totalHits + this.totalMisses;
    return {
      size: this.map.size,
      capacity: this.capacity,
      tierIndex: this.currentTierIdx,
      hitRate: totalAccesses > 0 ? this.totalHits / totalAccesses : 0,
      windowHitRate: this.accesses > 0 ? this.hits / this.accesses : 0,
      utilization: this.capacity > 0 ? this.map.size / this.capacity : 0,
      totalHits: this.totalHits,
      totalMisses: this.totalMisses
    };
  }

  // ---- Internal methods ----

  /**
   * Evict using frequency-weighted LRU (hybrid LRU + LFU).
   * Instead of pure LRU, we score entries and evict the least valuable.
   */
  _evict() {
    // For small caches, just evict LRU (tail)
    if (this.map.size <= 32) {
      const lru = this.tail.prev;
      if (lru !== this.head) {
        this._remove(lru);
        this.map.delete(lru.key);
      }
      return;
    }

    // Score the last 8 entries (near LRU end), evict worst score
    let worst = null;
    let worstScore = -Infinity;
    let current = this.tail.prev;
    const now = Date.now();
    const candidateCount = Math.min(8, this.map.size);

    for (let i = 0; i < candidateCount && current !== this.head; i++) {
      const timeSinceAccess = now - current.lastAccessed;
      // Higher score = less valuable = should evict
      const score = 0.7 * (timeSinceAccess / 60000) + 0.3 * (1 / (current.accessCount + 1));
      if (score > worstScore) {
        worstScore = score;
        worst = current;
      }
      current = current.prev;
    }

    if (worst) {
      this._remove(worst);
      this.map.delete(worst.key);
    }
  }

  /**
   * Check if we should auto-scale capacity.
   */
  _maybeScale() {
    if (this.accesses < this.windowSize) return;

    const hitRate = this.hits / this.accesses;
    const utilization = this.map.size / this.capacity;

    // Scale up: hit rate is low and we haven't maxed out tiers
    if (hitRate < this.scaleUpThreshold && this.currentTierIdx < this.tiers.length - 1) {
      this.currentTierIdx++;
      this.capacity = this.tiers[this.currentTierIdx];
    }

    // Scale down: hit rate is very high and utilization is low
    if (hitRate > this.scaleDownThreshold && utilization < this.utilizationThreshold && this.currentTierIdx > 0) {
      this.currentTierIdx--;
      const newCapacity = this.tiers[this.currentTierIdx];

      // Evict excess entries
      while (this.map.size > newCapacity) {
        const lru = this.tail.prev;
        if (lru !== this.head) {
          this._remove(lru);
          this.map.delete(lru.key);
        } else {
          break;
        }
      }
      this.capacity = newCapacity;
    }

    // Reset window counters
    this.hits = 0;
    this.misses = 0;
    this.accesses = 0;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _addToFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }
}
