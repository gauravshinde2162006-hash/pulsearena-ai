import { BaseAgent } from './BaseAgent.js';
import { EVENTS, PRIORITY } from '../engine/EventBus.js';
import { useVolunteerStore } from '../stores/index.js';

export class VolunteerAgent extends BaseAgent {
  constructor() {
    super('agent-volunteer', 'Volunteer Coordination AI');
  }

  onStart() {
    // Listen to generic directives that require human action
    this.subscribe('EMERGENCY_DIRECTIVE', this.handleEmergencyDirective.bind(this), PRIORITY.HIGH);
    this.subscribe('CROWD_RECOMMENDATION', this.handleCrowdRecommendation.bind(this), PRIORITY.NORMAL);
  }

  onTick(dt, simTime, tickCount) {
    if (tickCount % 120 === 0) { // Approx every 2s
      this.processTaskQueue();
    }
  }

  handleEmergencyDirective(payload) {
    if (payload.type === 'EVACUATION') {
      this.assignTaskToNearest('Crowd Control', payload.targetZone, 'Assist with evacuation routing.');
    } else if (payload.type === 'MEDICAL_DISPATCH') {
      this.assignTaskToNearest('Medical Support', payload.targetZone, 'Clear path for medical team.');
    }
  }

  handleCrowdRecommendation(payload) {
    if (payload.title.includes('Redirect')) {
      // Find area mentioned in title
      this.assignTaskToNearest('Guide', 'Entry Gates', payload.suggestedAction);
    }
  }

  assignTaskToNearest(roleRequired, location, description) {
    const store = useVolunteerStore.getState();
    const available = store.volunteers.filter(v => v.status === 'active' && v.role === roleRequired);
    
    if (available.length > 0) {
      // In a real app, use spatial hash to find closest. Here we pick random available for demo.
      const selected = available[Math.floor(Math.random() * available.length)];
      
      const task = {
        id: `task-${Date.now()}`,
        description,
        location,
        priority: 'high',
        assignedAt: Date.now()
      };
      
      store.assignTask(selected.id, task);
    }
  }

  processTaskQueue() {
    // Automatically complete tasks randomly to simulate work being done
    const store = useVolunteerStore.getState();
    const tasks = store.activeTasks;
    
    if (tasks.length > 0) {
      tasks.forEach(task => {
        // 5% chance per tick to complete
        if (Math.random() < 0.05) {
          store.completeTask(task.id);
        }
      });
    }
  }
}
