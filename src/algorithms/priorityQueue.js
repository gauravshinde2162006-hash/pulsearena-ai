/**
 * PulseArena AI — Indexed Min-Heap (Priority Queue)
 * 
 * Binary min-heap augmented with a position map for O(log n) priority updates.
 * Used by: A* pathfinding, Food Intelligence stall ranking, Volunteer task ordering.
 */

export class IndexedMinHeap {
  constructor() {
    this.heap = [];           // [{id, priority, data}]
    this.posMap = new Map();  // Map<id, heapIndex> for O(1) locate-by-id
  }

  get size() {
    return this.heap.length;
  }

  /**
   * Insert an item with a given priority.
   * @param {string|number} id - Unique identifier
   * @param {number} priority - Lower = higher priority
   * @param {*} data - Associated data
   * @returns {boolean} true if inserted, false if id already exists
   * Complexity: O(log n)
   */
  insert(id, priority, data = null) {
    if (this.posMap.has(id)) return false;

    const node = { id, priority, data };
    this.heap.push(node);
    const idx = this.heap.length - 1;
    this.posMap.set(id, idx);
    this._siftUp(idx);
    return true;
  }

  /**
   * Extract the minimum (highest priority) item.
   * @returns {{id, priority, data}|null}
   * Complexity: O(log n)
   */
  extractMin() {
    if (this.heap.length === 0) return null;

    const min = this.heap[0];
    this.posMap.delete(min.id);

    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.posMap.set(last.id, 0);
      this._siftDown(0);
    }

    return min;
  }

  /**
   * Peek at the minimum without removing.
   * @returns {{id, priority, data}|null}
   * Complexity: O(1)
   */
  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  /**
   * Update the priority of an existing item.
   * @param {string|number} id
   * @param {number} newPriority
   * @returns {boolean} true if updated
   * Complexity: O(log n) via position map lookup
   */
  updatePriority(id, newPriority) {
    if (!this.posMap.has(id)) return false;

    const idx = this.posMap.get(id);
    const oldPriority = this.heap[idx].priority;
    this.heap[idx].priority = newPriority;

    if (newPriority < oldPriority) {
      this._siftUp(idx);
    } else if (newPriority > oldPriority) {
      this._siftDown(idx);
    }

    return true;
  }

  /**
   * Check if an item exists in the heap.
   * @param {string|number} id
   * @returns {boolean}
   * Complexity: O(1)
   */
  contains(id) {
    return this.posMap.has(id);
  }

  /**
   * Remove a specific item by id.
   * @param {string|number} id
   * @returns {{id, priority, data}|null}
   * Complexity: O(log n)
   */
  delete(id) {
    if (!this.posMap.has(id)) return null;

    const idx = this.posMap.get(id);
    const removed = this.heap[idx];

    // Move last element to this position
    const lastIdx = this.heap.length - 1;
    if (idx !== lastIdx) {
      this._swap(idx, lastIdx);
      this.heap.pop();
      this.posMap.delete(removed.id);

      // Re-heapify
      if (idx < this.heap.length) {
        this._siftUp(idx);
        this._siftDown(idx);
      }
    } else {
      this.heap.pop();
      this.posMap.delete(removed.id);
    }

    return removed;
  }

  /**
   * Get the priority of an item.
   * @param {string|number} id
   * @returns {number|undefined}
   * Complexity: O(1)
   */
  getPriority(id) {
    if (!this.posMap.has(id)) return undefined;
    return this.heap[this.posMap.get(id)].priority;
  }

  /**
   * Clear the heap.
   */
  clear() {
    this.heap.length = 0;
    this.posMap.clear();
  }

  /**
   * Get all items as a sorted array (for debugging/display).
   * Complexity: O(n log n)
   */
  toSortedArray() {
    return [...this.heap].sort((a, b) => a.priority - b.priority);
  }

  // ---- Internal methods ----

  _siftUp(idx) {
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.heap[idx].priority < this.heap[parentIdx].priority) {
        this._swap(idx, parentIdx);
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  _siftDown(idx) {
    const n = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < n && this.heap[left].priority < this.heap[smallest].priority) {
        smallest = left;
      }
      if (right < n && this.heap[right].priority < this.heap[smallest].priority) {
        smallest = right;
      }

      if (smallest !== idx) {
        this._swap(idx, smallest);
        idx = smallest;
      } else {
        break;
      }
    }
  }

  _swap(i, j) {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;

    // Sync position map
    this.posMap.set(this.heap[i].id, i);
    this.posMap.set(this.heap[j].id, j);
  }
}
