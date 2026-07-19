/**
 * PulseArena AI — Ring Buffer with Severity Index
 * 
 * Fixed-capacity circular buffer for the alert system.
 * O(1) push/pop on both ends. Maintains a secondary severity index
 * for O(1) "how many critical alerts?" queries.
 * 
 * Used by: Alert system, EventBus history, log storage.
 */

export class RingBuffer {
  /**
   * @param {number} capacity - Maximum number of items
   */
  constructor(capacity = 100) {
    this.capacity = capacity;
    this.buffer = new Array(capacity);
    this.head = 0;       // Points to the front (oldest / first-in)
    this.tail = 0;       // Points to next write position
    this.count = 0;
    this._nextId = 0;

    // Secondary severity index: Map<severity, Set<alertId>>
    this.severityIndex = new Map();
  }

  /**
   * Push an item to the front (newest position).
   * @param {Object} item - Must have an `id` and `severity` field
   * @returns {Object|null} Evicted item if buffer was full
   * Complexity: O(1)
   */
  pushFront(item) {
    // Assign ID if not present
    if (item.id == null) {
      item.id = `rb-${this._nextId++}`;
    }

    let evicted = null;

    if (this.count === this.capacity) {
      // Evict oldest (at tail end)
      const evictIdx = (this.head + this.count - 1) % this.capacity;
      evicted = this.buffer[evictIdx];
      this._removeFromSeverityIndex(evicted);
      this.count--;
    }

    // Decrement head (circular)
    this.head = (this.head - 1 + this.capacity) % this.capacity;
    this.buffer[this.head] = item;
    this.count++;

    // Add to severity index
    this._addToSeverityIndex(item);

    return evicted;
  }

  /**
   * Push an item to the back (oldest position).
   * @param {Object} item
   * @returns {Object|null} Evicted item if buffer was full
   * Complexity: O(1)
   */
  pushBack(item) {
    if (item.id == null) {
      item.id = `rb-${this._nextId++}`;
    }

    let evicted = null;

    if (this.count === this.capacity) {
      evicted = this.buffer[this.head];
      this._removeFromSeverityIndex(evicted);
      this.head = (this.head + 1) % this.capacity;
      this.count--;
    }

    const writeIdx = (this.head + this.count) % this.capacity;
    this.buffer[writeIdx] = item;
    this.count++;

    this._addToSeverityIndex(item);

    return evicted;
  }

  /**
   * Pop the front (newest) item.
   * @returns {Object|null}
   * Complexity: O(1)
   */
  popFront() {
    if (this.count === 0) return null;

    const item = this.buffer[this.head];
    this.buffer[this.head] = undefined;
    this._removeFromSeverityIndex(item);
    this.head = (this.head + 1) % this.capacity;
    this.count--;

    return item;
  }

  /**
   * Pop the back (oldest) item.
   * @returns {Object|null}
   * Complexity: O(1)
   */
  popBack() {
    if (this.count === 0) return null;

    const idx = (this.head + this.count - 1) % this.capacity;
    const item = this.buffer[idx];
    this.buffer[idx] = undefined;
    this._removeFromSeverityIndex(item);
    this.count--;

    return item;
  }

  /**
   * Get item by logical index (0 = front/newest).
   * @param {number} i
   * @returns {Object|undefined}
   * Complexity: O(1)
   */
  getByIndex(i) {
    if (i < 0 || i >= this.count) return undefined;
    return this.buffer[(this.head + i) % this.capacity];
  }

  /**
   * Peek at the front item without removing.
   * @returns {Object|null}
   */
  peekFront() {
    return this.count > 0 ? this.buffer[this.head] : null;
  }

  /**
   * Peek at the back item without removing.
   * @returns {Object|null}
   */
  peekBack() {
    if (this.count === 0) return null;
    return this.buffer[(this.head + this.count - 1) % this.capacity];
  }

  /**
   * Get count of items with a given severity.
   * @param {string} severity
   * @returns {number}
   * Complexity: O(1)
   */
  countBySeverity(severity) {
    const set = this.severityIndex.get(severity);
    return set ? set.size : 0;
  }

  /**
   * Get all items with a given severity.
   * @param {string} severity
   * @returns {Object[]}
   * Complexity: O(k) where k = items with that severity
   */
  filterBySeverity(severity) {
    const set = this.severityIndex.get(severity);
    if (!set) return [];

    const result = [];
    for (const id of set) {
      // Linear scan is needed to find by ID in the ring
      for (let i = 0; i < this.count; i++) {
        const item = this.buffer[(this.head + i) % this.capacity];
        if (item && item.id === id) {
          result.push(item);
          break;
        }
      }
    }
    return result;
  }

  /**
   * Convert to array (front to back order).
   * @returns {Object[]}
   * Complexity: O(n)
   */
  toArray() {
    const arr = [];
    for (let i = 0; i < this.count; i++) {
      arr.push(this.buffer[(this.head + i) % this.capacity]);
    }
    return arr;
  }

  /**
   * Get a slice of items (for pagination/display).
   * @param {number} start - Start index (inclusive)
   * @param {number} end - End index (exclusive)
   * @returns {Object[]}
   */
  slice(start, end) {
    start = Math.max(0, start);
    end = Math.min(this.count, end);
    const arr = [];
    for (let i = start; i < end; i++) {
      arr.push(this.buffer[(this.head + i) % this.capacity]);
    }
    return arr;
  }

  /**
   * Iterator protocol for lazy consumption.
   */
  *[Symbol.iterator]() {
    for (let i = 0; i < this.count; i++) {
      yield this.buffer[(this.head + i) % this.capacity];
    }
  }

  /**
   * Clear all items.
   */
  clear() {
    this.buffer = new Array(this.capacity);
    this.head = 0;
    this.tail = 0;
    this.count = 0;
    this.severityIndex.clear();
  }

  get isEmpty() {
    return this.count === 0;
  }

  get isFull() {
    return this.count === this.capacity;
  }

  // ---- Internal severity index methods ----

  _addToSeverityIndex(item) {
    if (!item || !item.severity) return;
    if (!this.severityIndex.has(item.severity)) {
      this.severityIndex.set(item.severity, new Set());
    }
    this.severityIndex.get(item.severity).add(item.id);
  }

  _removeFromSeverityIndex(item) {
    if (!item || !item.severity) return;
    const set = this.severityIndex.get(item.severity);
    if (set) {
      set.delete(item.id);
      if (set.size === 0) {
        this.severityIndex.delete(item.severity);
      }
    }
  }
}
