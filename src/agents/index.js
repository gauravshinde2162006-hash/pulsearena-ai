import { CrowdAgent } from './CrowdAgent.js';
import { EmergencyAgent } from './EmergencyAgent.js';
import { VolunteerAgent } from './VolunteerAgent.js';
import { AnalyticsAgent } from './AnalyticsAgent.js';

class AgentManager {
  constructor() {
    this.agents = [
      new CrowdAgent(),
      new EmergencyAgent(),
      new VolunteerAgent(),
      new AnalyticsAgent()
    ];
  }

  startAll() {
    this.agents.forEach(agent => agent.start());
  }

  stopAll() {
    this.agents.forEach(agent => agent.stop());
  }
}

// Singleton
let _instance = null;
export function getAgentManager() {
  if (!_instance) {
    _instance = new AgentManager();
  }
  return _instance;
}
