import { BaseAgent } from './BaseAgent.js';
import { EVENTS, PRIORITY } from '../engine/EventBus.js';
import { useCrowdStore } from '../stores/index.js';

export class CrowdAgent extends BaseAgent {
  constructor() {
    super('agent-crowd', 'Crowd Intelligence AI');
    this.lastAlertTime = 0;
  }

  onStart() {
    // Listen for high-priority crowd alerts
    this.subscribe(EVENTS.CROWD_ALERT, this.handleCrowdAlert.bind(this), PRIORITY.HIGH);
    
    // Listen for scenario changes that might affect crowd behavior
    this.subscribe(EVENTS.SCENARIO_CHANGE, this.handleScenarioChange.bind(this), PRIORITY.NORMAL);
  }

  onTick(dt, simTime, tickCount) {
    // Process heavy crowd analytics every 60 ticks (approx 1s in sim time)
    if (tickCount % 60 === 0) {
      this.analyzeBottlenecks();
    }
  }

  handleCrowdAlert(payload, meta) {
    const { zoneId, zoneName, density, severity } = payload;
    
    // Debounce alerts to prevent spamming the decision engine/UI
    if (Date.now() - this.lastAlertTime < 2000) return;
    this.lastAlertTime = Date.now();

    // Logic: If density > 0.9, recommend redirecting gates
    if (density > 0.9 && zoneName.includes('Gate')) {
      this.publish('CROWD_RECOMMENDATION', {
        title: `Redirect traffic from ${zoneName}`,
        reasoning: [`Density critically high (${(density*100).toFixed(0)}%) at ${zoneName}`],
        suggestedAction: `Open overflow gates near ${zoneName} and redirect fans via digital signage.`,
        severity: 'high'
      }, PRIORITY.HIGH);
    }
  }

  handleScenarioChange(payload) {
    const { scenario } = payload;
    if (scenario === 'halftime') {
      this.publish('CROWD_RECOMMENDATION', {
        title: 'Prepare Food Courts',
        reasoning: ['Halftime approaching. Expected 40% surge in concourse traffic.'],
        suggestedAction: 'Deploy additional staff to food courts and restrooms.',
        severity: 'medium'
      }, PRIORITY.NORMAL);
    }
  }

  analyzeBottlenecks() {
    const zones = useCrowdStore.getState().zones;
    let worstZone = null;
    let maxDensity = 0;

    for (const [id, data] of Object.entries(zones)) {
      if (data.density > maxDensity && data.trend === 'rising') {
        maxDensity = data.density;
        worstZone = data;
      }
    }

    if (maxDensity > 0.85 && worstZone) {
      this.publish('BOTTLENECK_DETECTED', {
        zoneId: worstZone.id,
        density: maxDensity,
        trend: worstZone.trend
      }, PRIORITY.NORMAL);
    }
  }
}
