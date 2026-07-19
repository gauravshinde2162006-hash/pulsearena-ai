/**
 * PulseArena AI — Base Agent
 * 
 * Abstract class for all AI agents.
 * Connects to EventBus and provides standard hooks.
 */

import { getEventBus, PRIORITY } from '../engine/EventBus.js';
import { useSimulationStore } from '../stores/index.js';

export class BaseAgent {
  /**
   * @param {string} id - Agent identifier
   * @param {string} name - Human readable name
   */
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.eventBus = getEventBus();
    this.subscriptions = [];
    this.isRunning = false;
  }

  /**
   * Start the agent.
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.onStart();
    
    // Subscribe to simulation ticks for periodic updates
    this.subscribe('SIMULATION_TICK', this._onTick.bind(this), PRIORITY.NORMAL);
  }

  /**
   * Stop the agent and clean up subscriptions.
   */
  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    this.subscriptions.forEach(unsub => unsub());
    this.subscriptions = [];
    this.onStop();
  }

  /**
   * Helper to subscribe and track the unsubscription function.
   */
  subscribe(eventType, callback, priority = null) {
    const unsub = this.eventBus.subscribe(eventType, callback, priority);
    this.subscriptions.push(unsub);
    return unsub;
  }

  /**
   * Publish an event from this agent.
   */
  publish(eventType, payload, priority = PRIORITY.NORMAL) {
    return this.eventBus.publish(eventType, { ...payload, sourceAgent: this.id }, priority);
  }

  // ---- Lifecycle Hooks to be overridden ----

  onStart() {}
  onStop() {}
  onTick(dt, simTime, tickCount) {}

  // ---- Internal ----

  _onTick(payload) {
    if (!this.isRunning) return;
    this.onTick(payload.dt, payload.simTime, payload.tickCount);
  }
}
