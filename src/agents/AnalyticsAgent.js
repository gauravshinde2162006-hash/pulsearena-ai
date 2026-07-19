import { BaseAgent } from './BaseAgent.js';
import { EVENTS, PRIORITY } from '../engine/EventBus.js';
import { useAnalyticsStore } from '../stores/index.js';

export class AnalyticsAgent extends BaseAgent {
  constructor() {
    super('agent-analytics', 'Data Analytics AI');
  }

  onStart() {
    // Listen to ALL events on the LOW priority lane to aggregate data
    this.subscribe('FIRE_DETECTED', () => this.recordIncident('fire'), PRIORITY.LOW);
    this.subscribe('MEDICAL_EMERGENCY', () => this.recordIncident('medical'), PRIORITY.LOW);
    this.subscribe('POWER_FAILURE', () => this.recordIncident('power'), PRIORITY.LOW);
  }

  recordIncident(type) {
    const store = useAnalyticsStore.getState();
    store.setAggregatedStats({
      ...store,
      incidentCount: store.incidentCount + 1
    });
  }
}
