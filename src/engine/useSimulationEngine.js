import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../stores';

const EVENTS = [
  { 
    title: 'Kickoff', 
    type: 'info',
    duration: 15000,
    agent: 'Decision Engine',
    decision: {
      situationSummary: 'Match has commenced. Spectator influx at gates is stabilizing.',
      rootCause: 'Pre-match entry phase completing.',
      dataUsed: 'Turnstile throughput (8,500/hr), BLE beacon density at concourse, Ticket scan rate.',
      reason: 'Baseline metrics align with predictive models. No anomalies detected.',
      confidence: 99, 
      risk: 'Low', 
      businessImpact: 'Normal concession revenue anticipated.',
      recommendation: 'Transition security from entry-mode to patrol-mode.',
      eta: 'N/A', 
      expectedOutcome: 'Maintain steady state operations.'
    }
  },
  { 
    title: 'Goal', 
    type: 'success',
    duration: 15000,
    agent: 'Crowd AI',
    decision: {
      situationSummary: 'Home team scored. Concourse traffic spiking rapidly.',
      rootCause: 'Fans leaving seats to purchase food/beverages or use restrooms.',
      dataUsed: 'Audio sensors (110dB), Seat occupancy sensors (-15%), Concourse cameras (+40% movement).',
      reason: 'Historical data indicates a 4-7 minute surge window post-goal.',
      confidence: 96, 
      risk: 'Medium', 
      businessImpact: 'Vendor sales surge. Potential missed sales if queues exceed 5 mins.',
      recommendation: 'Pre-pour beverages at Level 1 bars. Deploy 2 janitorial staff to West Restrooms.',
      eta: '8 mins', 
      expectedOutcome: 'Capture maximum revenue and prevent restroom bottlenecks.'
    }
  },
  { 
    title: 'Crowd Surge', 
    type: 'warning',
    duration: 15000,
    agent: 'Navigation AI',
    decision: {
      situationSummary: 'Gate A throughput exceeded safe threshold (85%). Queue length exceeds configured limits.',
      rootCause: 'Late arrivals from delayed commuter train arriving simultaneously.',
      dataUsed: 'External transit API, Gate A camera feeds, Queue length (exceeds 40m).',
      reason: 'Redirecting 20% of traffic to Gate B will equalize wait times and prevent crush hazard.',
      confidence: 94, 
      risk: 'High', 
      businessImpact: 'Delayed entry for 500+ fans. Potential negative satisfaction scores.',
      recommendation: 'Deploy 3 volunteers to Gate A. Redirect spectators through Gate B via digital signage.',
      eta: '12 mins', 
      expectedOutcome: 'Reduce congestion by approximately 18% within 4 minutes.'
    }
  },
  { 
    title: 'Food Rush', 
    type: 'info',
    duration: 15000,
    agent: 'Transport AI',
    decision: {
      situationSummary: 'Level 1 vendor queues are expanding past optimal limits (avg 7 mins).',
      rootCause: 'Approaching halftime. Asymmetrical crowd distribution favoring Level 1.',
      dataUsed: 'POS transaction rate, Wait time analytics, Level 2 capacity sensors (40% utilization).',
      reason: 'Level 2 has excess capacity. Routing fans upwards will balance the load.',
      confidence: 91, 
      risk: 'Low', 
      businessImpact: '+$18k potential revenue if wait times kept under 4 mins.',
      recommendation: 'Update digital signage to promote Level 2 concessions (e.g. "Shorter lines upstairs!").',
      eta: '15 mins', 
      expectedOutcome: 'Normalize wait times to < 4 mins across all levels.'
    }
  },
  { 
    title: 'Rain', 
    type: 'warning',
    duration: 15000,
    agent: 'Crowd AI',
    decision: {
      situationSummary: 'Sudden precipitation detected. Fans in open seating moving to concourse.',
      rootCause: 'Unforecasted micro-cell rain storm.',
      dataUsed: 'Local weather radar API, Open seating density drop (-45%).',
      reason: 'Rapid influx into covered areas will create slip hazards and crowd friction.',
      confidence: 97, 
      risk: 'Medium', 
      businessImpact: 'High merchandise (ponchos) sales. Potential liability for slips/falls.',
      recommendation: 'Deploy wet floor signs. Dispatch vendors with ponchos to transition zones.',
      eta: '25 mins', 
      expectedOutcome: 'Prevent accidents and capitalize on weather-related merchandise demand.'
    }
  },
  { 
    title: 'Medical Emergency', 
    type: 'danger',
    duration: 15000,
    agent: 'Volunteer AI',
    decision: {
      situationSummary: 'Patron collapsed in Section 112.',
      rootCause: 'Possible cardiac event or heat exhaustion.',
      dataUsed: 'Biometric anomaly from wearable, Irregular movement patterns via CV, SOS app trigger.',
      reason: 'Immediate intervention required. Closest unit is Med 3 (45s away).',
      confidence: 98, 
      risk: 'High', 
      businessImpact: 'Critical life safety incident. Potential PR impact if delayed.',
      recommendation: 'Dispatch Medical Unit 3. Clear path using dynamic floor lighting. Hold nearby crowd movement.',
      eta: '5 mins', 
      expectedOutcome: 'Medical personnel reach patient in under 90 seconds.'
    }
  },
  { 
    title: 'Power Failure', 
    type: 'danger',
    duration: 15000,
    agent: 'Decision Engine',
    decision: {
      situationSummary: 'Localized blackout in Zone C. Emergency lighting activated.',
      rootCause: 'Grid fluctuation on substation 4.',
      dataUsed: 'Smart grid monitors, IoT light status, POS offline alerts.',
      reason: 'Darkness increases panic risk. Restoring baseline visibility is paramount.',
      confidence: 99, 
      risk: 'Extreme', 
      businessImpact: 'Vendor POS offline. Concession revenue paused in Zone C.',
      recommendation: 'Activate auxiliary generators for Zone C. Switch Navigation AI to low-power directional mode.',
      eta: '3 mins', 
      expectedOutcome: 'Prevent panic cascade and restore operational baseline within 45 seconds.'
    }
  },
  { 
    title: 'Fire', 
    type: 'danger',
    duration: 15000,
    agent: 'Emergency AI',
    decision: {
      situationSummary: 'Rapid temperature escalation and smoke in South Wing Kitchen 4.',
      rootCause: 'Grease fire in deep fryer unit.',
      dataUsed: 'Thermal cameras (450°C), Smoke detectors (Zone 4), Kitchen staff panic buttons.',
      reason: 'Fire spreading beyond suppression system capabilities. Evacuation required.',
      confidence: 99, 
      risk: 'Extreme', 
      businessImpact: 'Severe disruption. Life safety critical. Facility damage.',
      recommendation: 'TRIGGER EVACUATION PROTOCOL A. Dispatch Fire Dept immediately.',
      eta: 'Ongoing', 
      expectedOutcome: 'Safely evacuate South Wing within 4 minutes.'
    }
  },
  { 
    title: 'Evacuation', 
    type: 'danger',
    duration: 15000,
    agent: 'Navigation AI',
    decision: {
      situationSummary: 'Active fire confirmed. Phased evacuation in progress.',
      rootCause: 'Escalation of Kitchen 4 fire event.',
      dataUsed: 'Egress flow rates, Turnstile unlock status, Real-time density maps.',
      reason: 'Preventing bottlenecking at primary exits by routing to secondary egress points.',
      confidence: 95, 
      risk: 'Extreme', 
      businessImpact: 'Event suspended indefinitely. Full refund procedures likely.',
      recommendation: 'Route dynamic signage to nearest safe exits. Unlock all turnstiles. Halt incoming transport.',
      eta: '15 mins', 
      expectedOutcome: 'Complete stadium evacuation with zero casualties.'
    }
  },
  { 
    title: 'Recovery', 
    type: 'success',
    duration: 15000,
    agent: 'Decision Engine',
    decision: {
      situationSummary: 'Fire contained by Fire Dept. Structural integrity verified.',
      rootCause: 'Incident resolved. Safe to resume limited operations.',
      dataUsed: 'Fire command all-clear signal, Air quality sensors (PM2.5 nominal).',
      reason: 'Remaining fans can be re-accommodated in alternate zones.',
      confidence: 92, 
      risk: 'Low', 
      businessImpact: 'Event resuming. PR recovery phase begins.',
      recommendation: 'Dispatch cleaning crews to South Wing perimeter. Resume operations in alternate zones.',
      eta: '30 mins', 
      expectedOutcome: 'Re-establish secure perimeter and resume match within 45 minutes.'
    }
  }
];

export function useSimulationEngine() {
  const isRunning = useSimulationStore(s => s.isRunning);
  const timelineIndex = useSimulationStore(s => s.timelineIndex);
  const setTimelineIndex = useSimulationStore(s => s.setTimelineIndex);
  const addEvent = useSimulationStore(s => s.addEvent);
  const setAgentStatus = useSimulationStore(s => s.setAgentStatus);
  const setDecisionData = useSimulationStore(s => s.setDecisionData);
  const setReasoningChain = useSimulationStore(s => s.setReasoningChain);
  const setRunning = useSimulationStore(s => s.setRunning);
  

  
  const isProcessingRef = useRef(false);

  useEffect(() => {
    if (!isRunning) return;
    if (isProcessingRef.current) return;
    let isCancelled = false;

    const processNextEvent = async () => {
      if (isCancelled) return;
      isProcessingRef.current = true;
      
      const nextIdx = timelineIndex + 1;
      if (nextIdx >= EVENTS.length) {
        // Timeline finished, reset
        setRunning(false);
        setTimelineIndex(-1);
        isProcessingRef.current = false;
        return;
      }

      const evt = EVENTS[nextIdx];
      
      // 1. Reset Reasoning Chain & Set initial agent states
      setReasoningChain([]);
      const agentNames = ['Navigation AI', 'Crowd AI', 'Emergency AI', 'Volunteer AI', 'Transport AI', 'Decision Engine'];
      agentNames.forEach(name => setAgentStatus(name, 'Analyzing...'));

      // 2. Generate and Animate Reasoning Chain
      const steps = [
        { id: 1, agentName: 'Sensor Network', task: 'Detect Event Trigger', decision: evt.decision.rootCause, confidence: 99, executionTime: '12ms' },
        { id: 2, agentName: evt.agent, task: 'Evaluate Risk & Metrics', decision: `Risk Assessed: ${evt.decision.risk}`, confidence: Math.max(85, evt.decision.confidence - 5), executionTime: '45ms' },
        { id: 3, agentName: 'Decision Engine', task: 'Formulate Strategy', decision: evt.decision.recommendation, confidence: evt.decision.confidence, executionTime: '110ms' },
        { id: 4, agentName: 'Action Coordinator', task: 'Execute & Monitor', decision: evt.decision.expectedOutcome, confidence: Math.max(90, evt.decision.confidence - 2), executionTime: '34ms' }
      ];

      const currentChain = [];
      for (let i = 0; i < steps.length; i++) {
        if (isCancelled) {
          isProcessingRef.current = false;
          return;
        }
        
        // Push step in processing state
        const step = steps[i];
        currentChain.push({ ...step, status: 'Processing' });
        setReasoningChain([...currentChain]);
        
        // Update agent status for visual flair
        if (agentNames.includes(step.agentName)) {
           setAgentStatus(step.agentName, 'Processing Event...');
        }

        // Wait to simulate AI processing time
        await new Promise(r => setTimeout(r, 600));
        
        // Mark step completed
        currentChain[i].status = 'Completed';
        setReasoningChain([...currentChain]);
        
        if (agentNames.includes(step.agentName)) {
           setAgentStatus(step.agentName, 'Action Recommended');
        }
      }

      // Small pause before final update
      await new Promise(r => setTimeout(r, 300));
      if (isCancelled) {
        isProcessingRef.current = false;
        return;
      }

      // 3. Resolve AI states
      agentNames.forEach(name => setAgentStatus(name, 'Monitoring'));
      setAgentStatus(evt.agent, 'Action Recommended');

      // 4. Update Decision Engine Panel
      setDecisionData({
        ...evt.decision,
        responsibleAgent: evt.agent
      });

      // 5. Add to Global Timeline
      addEvent({
        title: evt.title,
        time: Date.now(),
        type: evt.type
      });
      
      // 6. Push Global State Changes based on Event Type
      const setMatchPhase = useSimulationStore.getState().setMatchPhase;

      if (evt.title === 'Kickoff') {
        setMatchPhase('first-half');
      } else if (evt.title === 'Goal') {
        setMatchPhase('first-half');
      } else if (evt.title === 'Crowd Surge') {
        setOverallDensity(0.85, 'rising');
        setMatchPhase('first-half');
      } else if (evt.title === 'Food Rush') {
        setMatchPhase('half-time');
      } else if (evt.title === 'Rain') {
        setMatchPhase('second-half');
      } else if (evt.title === 'Medical Emergency') {
        setEmergencies([{ id: 'm1', type: 'medical', location: 'Section 112', status: 'active', time: 'Just now' }]);
      } else if (evt.title === 'Power Failure') {
        setEmergencies([
          { id: 'p1', type: 'power', location: 'Zone C', status: 'active', time: 'Just now' },
          { id: 'm1', type: 'medical', location: 'Section 112', status: 'active', time: '2m ago' }
        ]);
      } else if (evt.title === 'Fire') {
        setEmergencies([
          { id: 'f1', type: 'fire', location: 'South Wing Kitchen', status: 'critical', time: 'Just now' },
          { id: 'm1', type: 'medical', location: 'Section 112', status: 'active', time: '2m ago' },
          { id: 'p1', type: 'power', location: 'Zone C', status: 'active', time: '5m ago' }
        ]);
      } else if (evt.title === 'Evacuation') {
        setMatchPhase('Suspended');
      } else if (evt.title === 'Recovery') {
        setEmergencies([]);
        setOverallDensity(0.65, 'falling');
        setMatchPhase('post-match');
      }

      // 7. Advance Index
      setTimelineIndex(nextIdx);

      // 8. Schedule next event based on duration
      isProcessingRef.current = false;
    };

    processNextEvent();

    return () => {
      isCancelled = true;
      isProcessingRef.current = false;
    };
  }, [isRunning, timelineIndex]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        const state = useSimulationStore.getState();
        if (state.matchPhase !== 'pre-match' && state.matchPhase !== 'Suspended' && state.matchPhase !== 'Full Time') {
          const currentSecs = Number.isFinite(state.matchSeconds) ? state.matchSeconds : 0;
          const nextSecs = currentSecs + 1;
          const mm = Math.floor(nextSecs / 60).toString().padStart(2, '0');
          const ss = (nextSecs % 60).toString().padStart(2, '0');
          
          state.setMatchSeconds(nextSecs);
          state.setMatchTime(`${mm}:${ss}`);
        }
      }, 1000); // 1 real second = 1 match second
    }
    return () => clearInterval(interval);
  }, [isRunning]);

}
