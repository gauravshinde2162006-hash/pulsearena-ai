/**
 * PulseArena AI — Zustand Stores
 * 
 * 6 domain stores with selector pattern for atomic rerenders.
 * Uses shallow equality comparator for object/array selectors.
 */

import { create } from 'zustand';

// Helper to generate realistic dummy time-series data
const generateTimeSeries = (base, variance) => {
  const data = [];
  const now = Date.now();
  for (let i = 0; i < 100; i++) {
    data.push({
      time: now - (100 - i) * 60000,
      value: Math.max(0, base + Math.sin(i / 10) * variance + (Math.random() - 0.5) * (variance / 2))
    });
  }
  return data;
};

// ============================================================
// 1. Simulation Store
// ============================================================
export const useSimulationStore = create((set, get) => ({
  // State
  isRunning: false,
  speed: 1,
  currentScenario: 'normal',
  simulationTime: 0,       // In-simulation time (ms)
  matchTime: '00:00',
  matchSeconds: 0,
  matchPhase: 'pre-match', // pre-match | first-half | half-time | second-half | post-match
  eventHistory: [],
  matchScore: { home: 0, away: 0 },
  weather: { temp: 28, humidity: 65, condition: 'clear', rain: false, windSpeed: 8 },
  totalAttendance: 67500,

  // Global AI OS State
  timelineIndex: -1, // Tracks the progression of global events
  agentsStatus: {
    'Navigation AI': 'Idle',
    'Crowd AI': 'Idle',
    'Emergency AI': 'Idle',
    'Volunteer AI': 'Idle',
    'Transport AI': 'Idle',
    'Decision Engine': 'Idle'
  },
  decisionData: {
    recommendation: 'Status Nominal. Continue standard operations.',
    confidence: 99,
    risk: 'Low',
    reason: 'No anomalies detected.',
    affectedArea: 'None',
    eta: 'N/A',
    priority: 'Routine',
    responsibleAgent: 'Decision Engine',
    businessImpact: 'None'
  },
  reasoningChain: [],
  
  
  // Actions
  setAgentStatus: (agent, status) => set((state) => ({
    agentsStatus: { ...state.agentsStatus, [agent]: status }
  })),
  setDecisionData: (data) => set({ decisionData: data }),
  setReasoningChain: (chain) => set({ reasoningChain: chain }),
  setTimelineIndex: (idx) => set({ timelineIndex: idx }),

  setRunning: (running) => set({ isRunning: running }),
  setSpeed: (speed) => set({ speed }),
  setScenario: (scenario) => set({ currentScenario: scenario }),
  updateSimulationTime: (time) => set({ simulationTime: time }),
  setMatchTime: (time) => set({ matchTime: time }),
  setMatchSeconds: (secs) => set({ matchSeconds: secs }),
  setMatchPhase: (phase) => set({ matchPhase: phase }),
  setMatchScore: (score) => set({ matchScore: score }),
  setWeather: (weather) => set({ weather }),
  setTotalAttendance: (n) => set({ totalAttendance: n }),
  addEvent: (event) => set(state => {
    // Add unique ID to event for timeline rendering
    const newEvent = { ...event, id: Date.now() + Math.random() };
    return {
      eventHistory: [newEvent, ...state.eventHistory].slice(0, 100)
    };
  }),
  reset: () => set({
    isRunning: false,
    speed: 1,
    currentScenario: 'normal',
    simulationTime: 0,
    matchTime: '00:00',
    matchSeconds: 0,
    matchPhase: 'pre-match',
    eventHistory: [],
    matchScore: { home: 0, away: 0 },
    weather: { temp: 28, humidity: 65, condition: 'clear', rain: false, windSpeed: 8 },
    totalAttendance: 67500
  })
}));

// ============================================================
// 2. Crowd Store
// ============================================================
export const useCrowdStore = create((set) => ({
  // Per-zone density data: Map-like object { zoneId: { density, trend, prediction, ... } }
  zones: {},
  overallDensity: 0.78,
  overallTrend: 'rising',
  hotspots: [],          // Zones with density > 0.8
  predictions: {},       // { zoneId: { min5, min10, min15 } }
  heatmapData: [],       // For ECharts heatmap
  movementVectors: [],   // Crowd flow direction per zone
  queueEstimates: {},    // { facilityId: { length, waitTime } }
  lastUpdate: 0,

  // Actions
  updateZone: (zoneId, data) => set(state => ({
    zones: { ...state.zones, [zoneId]: { ...state.zones[zoneId], ...data } }
  })),
  updateBatch: (updates) => set(state => {
    const newZones = { ...state.zones };
    for (const [zoneId, data] of Object.entries(updates)) {
      newZones[zoneId] = { ...newZones[zoneId], ...data };
    }
    return { zones: newZones, lastUpdate: Date.now() };
  }),
  setOverallDensity: (density) => set({ overallDensity: density }),
  setOverallTrend: (trend) => set({ overallTrend: trend }),
  setHotspots: (hotspots) => set({ hotspots }),
  setPredictions: (predictions) => set({ predictions }),
  setHeatmapData: (data) => set({ heatmapData: data }),
  setMovementVectors: (vectors) => set({ movementVectors: vectors }),
  setQueueEstimates: (estimates) => set({ queueEstimates: estimates }),
  reset: () => set({ zones: {}, overallDensity: 0.45, overallTrend: 'stable', hotspots: [], predictions: {}, heatmapData: [], movementVectors: [], queueEstimates: {}, lastUpdate: 0 })
}));

// ============================================================
// 3. Emergency Store
// ============================================================
export const useEmergencyStore = create((set) => ({
  activeEmergencies: [
    { id: 'inc-01', type: 'crowd_surge', location: 'Gate N', severity: 'high', reportedAt: Date.now() - 300000 },
    { id: 'inc-02', type: 'medical', location: 'Section 112', severity: 'medium', reportedAt: Date.now() - 120000 }
  ],
  evacuationRoutes: [],
  medicalStaff: [],
  alertHistory: [],         // Ring buffer contents (rendered)
  alertCounts: { critical: 0, high: 1, medium: 1, low: 0 },
  emergencyMode: true,
  blockedEdges: ['n-concourse-e-concourse'],
  nearestMedical: null,
  lastIncident: { id: 'inc-01', type: 'crowd_surge', location: 'Gate N', severity: 'high', reportedAt: Date.now() - 300000 },

  // Actions
  addEmergency: (emergency) => set(state => ({
    activeEmergencies: [emergency, ...state.activeEmergencies],
    emergencyMode: true,
    lastIncident: emergency
  })),
  resolveEmergency: (id) => set(state => ({
    activeEmergencies: state.activeEmergencies.filter(e => e.id !== id),
    emergencyMode: state.activeEmergencies.filter(e => e.id !== id).length > 0
  })),
  setEvacuationRoutes: (routes) => set({ evacuationRoutes: routes }),
  setMedicalStaff: (staff) => set({ medicalStaff: staff }),
  setAlertHistory: (alerts) => set({ alertHistory: alerts }),
  setAlertCounts: (counts) => set({ alertCounts: counts }),
  setBlockedEdges: (edges) => set({ blockedEdges: edges }),
  setNearestMedical: (medical) => set({ nearestMedical: medical }),
  reset: () => set({ activeEmergencies: [], evacuationRoutes: [], medicalStaff: [], alertHistory: [], alertCounts: { critical: 0, high: 0, medium: 0, low: 0 }, emergencyMode: false, blockedEdges: [], nearestMedical: null, lastIncident: null })
}));

// ============================================================
// 4. Navigation Store
// ============================================================
export const useNavigationStore = create((set) => ({
  currentRoute: null,     // { path, distance, eta, routeType }
  routeType: 'fastest',   // fastest | safest | wheelchair | family | emergency
  startNode: null,
  endNode: null,
  waypoints: [],
  eta: null,
  isCalculating: false,
  routeHistory: [],
  graphVersion: 0,
  availableDestinations: [],

  // Actions
  setRoute: (route) => set({ currentRoute: route, isCalculating: false }),
  setRouteType: (type) => set({ routeType: type }),
  setStartNode: (node) => set({ startNode: node }),
  setEndNode: (node) => set({ endNode: node }),
  setCalculating: (val) => set({ isCalculating: val }),
  setEta: (eta) => set({ eta }),
  setAvailableDestinations: (dests) => set({ availableDestinations: dests }),
  addToHistory: (route) => set(state => ({
    routeHistory: [route, ...state.routeHistory].slice(0, 20)
  })),
  clearRoute: () => set({ currentRoute: null, startNode: null, endNode: null, waypoints: [], eta: null }),
  reset: () => set({ currentRoute: null, routeType: 'fastest', startNode: null, endNode: null, waypoints: [], eta: null, isCalculating: false, routeHistory: [], graphVersion: 0, availableDestinations: [] })
}));

// ============================================================
// 5. Analytics Store
// ============================================================
export const useAnalyticsStore = create((set) => ({
  // Time-series data for each metric
  trafficTimeSeries: generateTimeSeries(45000, 15000),
  crowdTimeSeries: generateTimeSeries(0.65, 0.2),
  medicalTimeSeries: generateTimeSeries(5, 3),
  energyTimeSeries: generateTimeSeries(120, 40),
  wasteTimeSeries: generateTimeSeries(80, 20),
  
  // Aggregated stats
  totalVisitors: 67500,
  peakCrowdDensity: 0.72,
  avgWaitTime: 4.2,
  incidentCount: 3,
  volunteerEfficiency: 0.87,
  greenScore: 78,
  satisfactionScore: 4.2,
  
  // Trends
  trends: {
    traffic: 'rising',
    crowd: 'stable',
    incidents: 'falling',
    energy: 'stable'
  },

  // Actions
  appendTimeSeries: (metric, dataPoint) => set(state => {
    const key = `${metric}TimeSeries`;
    const current = state[key] || [];
    return { [key]: [...current.slice(-7199), dataPoint] }; // Keep last 7200 points (2hrs)
  }),
  setAggregatedStats: (stats) => set(stats),
  setTrends: (trends) => set({ trends }),
  reset: () => set({ trafficTimeSeries: [], crowdTimeSeries: [], medicalTimeSeries: [], energyTimeSeries: [], wasteTimeSeries: [], totalVisitors: 67500, peakCrowdDensity: 0.72, avgWaitTime: 4.2, incidentCount: 3, volunteerEfficiency: 0.87, greenScore: 78, satisfactionScore: 4.2, trends: { traffic: 'rising', crowd: 'stable', incidents: 'falling', energy: 'stable' } })
}));

// ============================================================
// 6. Volunteer Store
// ============================================================
export const useVolunteerStore = create((set) => ({
  volunteers: [],          // Full volunteer roster
  activeTasks: [],         // Current task assignments
  completedTasks: [],
  taskQueue: [],           // Pending tasks (priority ordered)
  leaderboard: [],         // Top volunteers by score
  totalVolunteers: 156,
  activeVolunteers: 142,
  completionRate: 0.91,
  avgResponseTime: 3.2,    // minutes

  // Actions
  setVolunteers: (volunteers) => set({ volunteers }),
  setActiveTasks: (tasks) => set({ activeTasks: tasks }),
  addCompletedTask: (task) => set(state => ({
    completedTasks: [task, ...state.completedTasks].slice(0, 200)
  })),
  setTaskQueue: (queue) => set({ taskQueue: queue }),
  setLeaderboard: (board) => set({ leaderboard: board }),
  updateStats: (stats) => set(stats),
  assignTask: (volunteerId, task) => set(state => ({
    activeTasks: [...state.activeTasks, { ...task, volunteerId }]
  })),
  completeTask: (taskId) => set(state => {
    const task = state.activeTasks.find(t => t.id === taskId);
    return {
      activeTasks: state.activeTasks.filter(t => t.id !== taskId),
      completedTasks: task ? [task, ...state.completedTasks].slice(0, 200) : state.completedTasks
    };
  }),
  reset: () => set({ volunteers: [], activeTasks: [], completedTasks: [], taskQueue: [], leaderboard: [], totalVolunteers: 156, activeVolunteers: 142, completionRate: 0.91, avgResponseTime: 3.2 })
}));
