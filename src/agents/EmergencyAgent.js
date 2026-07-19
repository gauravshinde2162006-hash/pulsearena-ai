import { BaseAgent } from './BaseAgent.js';
import { EVENTS, PRIORITY } from '../engine/EventBus.js';
import { useEmergencyStore } from '../stores/index.js';

export class EmergencyAgent extends BaseAgent {
  constructor() {
    super('agent-emergency', 'Emergency Response AI');
  }

  onStart() {
    this.subscribe(EVENTS.FIRE_DETECTED, this.handleFire.bind(this), PRIORITY.CRITICAL);
    this.subscribe(EVENTS.MEDICAL_EMERGENCY, this.handleMedical.bind(this), PRIORITY.CRITICAL);
    this.subscribe(EVENTS.POWER_FAILURE, this.handlePowerFailure.bind(this), PRIORITY.CRITICAL);
  }

  handleFire(payload, meta) {
    const { zoneId, zoneName } = payload;
    
    // Automatically block routing through this zone
    // Trigger evacuation routes
    useEmergencyStore.getState().setEvacuationRoutes([
      { from: zoneId, to: 'exit-1' },
      { from: zoneId, to: 'exit-2' }
    ]);

    this.publish('EMERGENCY_DIRECTIVE', {
      type: 'EVACUATION',
      targetZone: zoneName,
      message: `Evacuate ${zoneName} immediately via nearest exits.`
    }, PRIORITY.CRITICAL);
  }

  handleMedical(payload, meta) {
    const { zoneName } = payload;
    
    this.publish('EMERGENCY_DIRECTIVE', {
      type: 'MEDICAL_DISPATCH',
      targetZone: zoneName,
      message: `Medical team dispatched to ${zoneName}. Please clear the area.`
    }, PRIORITY.CRITICAL);
  }

  handlePowerFailure(payload, meta) {
    this.publish('EMERGENCY_DIRECTIVE', {
      type: 'SYSTEM_OVERRIDE',
      message: `Switching to backup generators in ${payload.affected.join(', ')}.`
    }, PRIORITY.CRITICAL);
  }
}
