/**
 * PulseArena AI — EventBus with Priority Lanes
 * 
 * Centralized pub/sub pattern with four priority lanes:
 * - Critical: Immediate microtask (queueMicrotask)
 * - High: Next microtask (Promise.resolve)
 * - Normal: RAF batch (requestAnimationFrame)
 * - Low: Idle callback (requestIdleCallback)
 * 
 * Features: Event deduplication within frame, ring buffer history.
 */

import { RingBuffer } from '../algorithms/ringBuffer.js';

export const PRIORITY = {
  CRITICAL: 'critical',  // Life-safety — immediate microtask
  HIGH: 'high',          // Important — next microtask
  NORMAL: 'normal',      // Standard — RAF batch
  LOW: 'low'             // Analytics — idle callback
};

// Event type constants
export const EVENTS = {
  // Critical
  FIRE_DETECTED: 'FIRE_DETECTED',
  MEDICAL_EMERGENCY: 'MEDICAL_EMERGENCY',
  SECURITY_BREACH: 'SECURITY_BREACH',
  POWER_FAILURE: 'POWER_FAILURE',

  // High
  CROWD_ALERT: 'CROWD_ALERT',
  ROUTE_BLOCKED: 'ROUTE_BLOCKED',
  EVACUATION_UPDATE: 'EVACUATION_UPDATE',

  // Normal
  CROWD_UPDATE: 'CROWD_UPDATE',
  GATE_CONGESTION: 'GATE_CONGESTION',
  GOAL_CELEBRATION: 'GOAL_CELEBRATION',
  HEAVY_RAIN: 'HEAVY_RAIN',
  WEATHER_UPDATE: 'WEATHER_UPDATE',
  FOOD_UPDATE: 'FOOD_UPDATE',
  TRANSPORT_UPDATE: 'TRANSPORT_UPDATE',
  SIMULATION_TICK: 'SIMULATION_TICK',
  SCENARIO_CHANGE: 'SCENARIO_CHANGE',

  // Low
  ANALYTICS_UPDATE: 'ANALYTICS_UPDATE',
  LEADERBOARD_UPDATE: 'LEADERBOARD_UPDATE',
  SUSTAINABILITY_UPDATE: 'SUSTAINABILITY_UPDATE',
  AGENT_HEALTH_UPDATE: 'AGENT_HEALTH_UPDATE'
};

export class EventBus {
  constructor() {
    // Subscribers: Map<eventType, Map<priority, Set<callback>>>
    this.subscribers = new Map();

    // Priority queues for batching
    this.normalQueue = [];    // Batched for RAF dispatch
    this.lowQueue = [];       // Batched for idle dispatch

    this.rafScheduled = false;
    this.idleScheduled = false;

    // Event history (ring buffer per event type)
    this.history = new Map();
    this.historyCapacity = 50;

    // Global event counter
    this._eventId = 0;

    // Metrics
    this.publishCount = 0;
    this.dispatchCount = 0;
  }

  /**
   * Subscribe to an event type with optional priority filter.
   * @param {string} eventType - Event type to listen for
   * @param {Function} callback - (payload, eventMeta) => void
   * @param {string} priority - Which priority lane to listen on (default: all)
   * @returns {Function} Unsubscribe function
   * Complexity: O(1)
   */
  subscribe(eventType, callback, priority = null) {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, new Map());
    }

    const typeMap = this.subscribers.get(eventType);

    // If no priority specified, subscribe to all lanes
    const priorities = priority ? [priority] : [PRIORITY.CRITICAL, PRIORITY.HIGH, PRIORITY.NORMAL, PRIORITY.LOW];

    for (const p of priorities) {
      if (!typeMap.has(p)) {
        typeMap.set(p, new Set());
      }
      typeMap.get(p).add(callback);
    }

    // Return unsubscribe function
    return () => {
      for (const p of priorities) {
        typeMap.get(p)?.delete(callback);
      }
    };
  }

  /**
   * Publish an event.
   * @param {string} eventType
   * @param {*} payload
   * @param {string} priority - Priority lane (default: NORMAL)
   * @param {string|null} parentEventId - For cause-and-effect tracking
   * @returns {string} Event ID
   * Complexity: O(1) — pushes to appropriate queue
   */
  publish(eventType, payload = null, priority = PRIORITY.NORMAL, parentEventId = null) {
    const eventId = `evt-${this._eventId++}`;
    const eventMeta = {
      id: eventId,
      type: eventType,
      timestamp: Date.now(),
      priority,
      parentEventId
    };

    this.publishCount++;

    // Store in history
    this._addToHistory(eventType, { ...eventMeta, payload });

    switch (priority) {
      case PRIORITY.CRITICAL:
        // Immediate microtask — fires within current frame
        queueMicrotask(() => this._dispatch(eventType, payload, eventMeta, PRIORITY.CRITICAL));
        break;

      case PRIORITY.HIGH:
        // Next microtask
        Promise.resolve().then(() => this._dispatch(eventType, payload, eventMeta, PRIORITY.HIGH));
        break;

      case PRIORITY.NORMAL:
        // Batch for RAF
        this.normalQueue.push({ eventType, payload, eventMeta });
        this._scheduleRAF();
        break;

      case PRIORITY.LOW:
        // Batch for idle
        this.lowQueue.push({ eventType, payload, eventMeta });
        this._scheduleIdle();
        break;

      default:
        this._dispatch(eventType, payload, eventMeta, PRIORITY.NORMAL);
    }

    return eventId;
  }

  /**
   * Get last N events of a given type from history.
   * @param {string} eventType
   * @param {number} count
   * @returns {Array}
   * Complexity: O(k)
   */
  getHistory(eventType, count = 10) {
    const buffer = this.history.get(eventType);
    if (!buffer) return [];
    return buffer.slice(0, Math.min(count, buffer.count));
  }

  /**
   * Force-dispatch all queued events.
   */
  flush() {
    this._flushNormalQueue();
    this._flushLowQueue();
  }

  /**
   * Remove all subscribers and clear queues.
   */
  destroy() {
    this.subscribers.clear();
    this.normalQueue.length = 0;
    this.lowQueue.length = 0;
    this.history.clear();
  }

  /**
   * Get event bus stats.
   */
  get stats() {
    let subscriberCount = 0;
    for (const typeMap of this.subscribers.values()) {
      for (const prioritySet of typeMap.values()) {
        subscriberCount += prioritySet.size;
      }
    }
    return {
      subscriberCount,
      publishCount: this.publishCount,
      dispatchCount: this.dispatchCount,
      normalQueueSize: this.normalQueue.length,
      lowQueueSize: this.lowQueue.length
    };
  }

  // ---- Internal methods ----

  _dispatch(eventType, payload, eventMeta, priority) {
    const typeMap = this.subscribers.get(eventType);
    if (!typeMap) return;

    const callbacks = typeMap.get(priority);
    if (!callbacks) return;

    for (const callback of callbacks) {
      try {
        callback(payload, eventMeta);
        this.dispatchCount++;
      } catch (err) {
        console.error(`[EventBus] Error in subscriber for ${eventType}:`, err);
      }
    }
  }

  _scheduleRAF() {
    if (this.rafScheduled) return;
    this.rafScheduled = true;

    requestAnimationFrame(() => {
      this.rafScheduled = false;
      this._flushNormalQueue();
    });
  }

  _scheduleIdle() {
    if (this.idleScheduled) return;
    this.idleScheduled = true;

    const callback = () => {
      this.idleScheduled = false;
      this._flushLowQueue();
    };

    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(callback, { timeout: 50 });
    } else {
      // Fallback for Safari
      setTimeout(callback, 50);
    }
  }

  _flushNormalQueue() {
    const queue = this.normalQueue;
    this.normalQueue = [];

    // Deduplicate: merge same event types into batch
    const batched = new Map();
    for (const item of queue) {
      let items = batched.get(item.eventType);
      if (!items) {
        items = [];
        batched.set(item.eventType, items);
      }
      items.push(item);
    }

    for (const [eventType, items] of batched) {
      if (items.length === 1) {
        this._dispatch(eventType, items[0].payload, items[0].eventMeta, PRIORITY.NORMAL);
      } else {
        // Batch dispatch — send array of payloads
        const batchedPayload = items.map(i => i.payload);
        const batchMeta = { ...items[0].eventMeta, batched: true, batchSize: items.length };
        this._dispatch(eventType, batchedPayload, batchMeta, PRIORITY.NORMAL);
      }
    }
  }

  _flushLowQueue() {
    const queue = this.lowQueue;
    this.lowQueue = [];
    for (const item of queue) {
      this._dispatch(item.eventType, item.payload, item.eventMeta, PRIORITY.LOW);
    }
  }

  _addToHistory(eventType, event) {
    if (!this.history.has(eventType)) {
      this.history.set(eventType, new RingBuffer(this.historyCapacity));
    }
    this.history.get(eventType).pushFront(event);
  }
}

// Singleton instance
let _instance = null;

export function getEventBus() {
  if (!_instance) {
    _instance = new EventBus();
  }
  return _instance;
}

export function resetEventBus() {
  if (_instance) {
    _instance.destroy();
  }
  _instance = new EventBus();
  return _instance;
}
