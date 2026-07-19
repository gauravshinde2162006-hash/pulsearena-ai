/**
 * PulseArena AI — Object Pool
 * 
 * Pre-allocates and recycles frequently created/destroyed objects
 * to eliminate GC pressure. LIFO stack for cache locality.
 * 
 * Used by: Recommendation objects, Alert objects, SimulationEvents, CrowdSamples.
 */

export class ObjectPool {
  /**
   * @param {Function} factory - () => new object
   * @param {Function} reset - (obj) => clear all fields to defaults
   * @param {number} initialSize - Pre-allocated pool size (default: 32)
   */
  constructor(factory, reset, initialSize = 32) {
    this.factory = factory;
    this.reset = reset;
    this.pool = [];  // Free list (stack — LIFO for cache locality)
    this.activeCount = 0;
    this.totalCreated = 0;

    // Pre-allocate
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.factory());
      this.totalCreated++;
    }
  }

  /**
   * Acquire an object from the pool (or create new if empty).
   * @returns {Object}
   * Complexity: O(1) — pop from free list, or factory() if empty
   */
  acquire() {
    this.activeCount++;
    if (this.pool.length > 0) {
      return this.pool.pop();
    }
    this.totalCreated++;
    return this.factory();
  }

  /**
   * Release an object back to the pool.
   * @param {Object} obj
   * Complexity: O(1) — reset and push back to free list
   */
  release(obj) {
    this.reset(obj);
    this.pool.push(obj);
    this.activeCount = Math.max(0, this.activeCount - 1);
  }

  /**
   * Release multiple objects back to the pool.
   * @param {Object[]} objects
   */
  releaseAll(objects) {
    for (const obj of objects) {
      this.release(obj);
    }
  }

  /**
   * Get pool stats.
   */
  get stats() {
    return {
      available: this.pool.length,
      active: this.activeCount,
      totalCreated: this.totalCreated,
      peakActive: this.totalCreated - this.pool.length
    };
  }

  /**
   * Pre-warm the pool with additional objects.
   * @param {number} count
   */
  prewarm(count) {
    for (let i = 0; i < count; i++) {
      this.pool.push(this.factory());
      this.totalCreated++;
    }
  }

  /**
   * Drain excess objects to free memory (keep at least `keep` objects).
   * @param {number} keep - Minimum objects to keep in pool
   */
  drain(keep = 16) {
    while (this.pool.length > keep) {
      this.pool.pop();
    }
  }
}

// ---- Pre-configured pool factories ----

/**
 * Create a Recommendation object pool.
 */
export function createRecommendationPool(initialSize = 64) {
  return new ObjectPool(
    () => ({
      id: '', title: '', confidence: 0, severity: 'low',
      reasoning: [], impact: '', suggestedAction: '',
      sourceAgent: '', timestamp: 0, expiresIn: 0,
      affectedArea: '', estimatedPeopleImpacted: 0,
      estimatedResolutionTime: 0, priority: 5,
      riskScore: 0, businessImpact: 'low',
      recommendationLifetime: 600000, status: 'pending'
    }),
    (obj) => {
      obj.id = ''; obj.title = ''; obj.confidence = 0; obj.severity = 'low';
      obj.reasoning = []; obj.impact = ''; obj.suggestedAction = '';
      obj.sourceAgent = ''; obj.timestamp = 0; obj.expiresIn = 0;
      obj.affectedArea = ''; obj.estimatedPeopleImpacted = 0;
      obj.estimatedResolutionTime = 0; obj.priority = 5;
      obj.riskScore = 0; obj.businessImpact = 'low';
      obj.recommendationLifetime = 600000; obj.status = 'pending';
    },
    initialSize
  );
}

/**
 * Create an Alert object pool.
 */
export function createAlertPool(initialSize = 32) {
  return new ObjectPool(
    () => ({
      id: '', type: '', severity: 'low', message: '',
      timestamp: 0, source: '', zone: '', resolved: false
    }),
    (obj) => {
      obj.id = ''; obj.type = ''; obj.severity = 'low'; obj.message = '';
      obj.timestamp = 0; obj.source = ''; obj.zone = ''; obj.resolved = false;
    },
    initialSize
  );
}

/**
 * Create a SimulationEvent object pool.
 */
export function createSimEventPool(initialSize = 16) {
  return new ObjectPool(
    () => ({
      type: '', payload: null, timestamp: 0,
      source: '', parentEventId: null
    }),
    (obj) => {
      obj.type = ''; obj.payload = null; obj.timestamp = 0;
      obj.source = ''; obj.parentEventId = null;
    },
    initialSize
  );
}

/**
 * Create a CrowdSample object pool.
 */
export function createCrowdSamplePool(initialSize = 64) {
  return new ObjectPool(
    () => ({
      zoneId: '', density: 0, flowRate: 0,
      timestamp: 0, prediction: 0
    }),
    (obj) => {
      obj.zoneId = ''; obj.density = 0; obj.flowRate = 0;
      obj.timestamp = 0; obj.prediction = 0;
    },
    initialSize
  );
}
