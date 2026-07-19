/**
 * PulseArena AI — Simulation Engine
 * 
 * Drives the entire simulation using GameLoop + seeded PRNG.
 * Runs mock generators, publishes events, triggers agent processing.
 * 
 * Uses EventBus for decoupled event distribution.
 */

import { GameLoop } from './GameLoop.js';
import { SeededRandom } from './prng.js';
import { getEventBus, EVENTS, PRIORITY } from '../engine/EventBus.js';
import { STADIUM_ZONES, FOOD_STALLS } from '../data/stadium.js';
import {
  useSimulationStore,
  useCrowdStore,
  useEmergencyStore,
  useAnalyticsStore,
  useVolunteerStore
} from '../stores/index.js';
import { getAgentManager } from '../agents/index.js';

export class SimulationEngine {
  constructor() {
    this.rng = new SeededRandom(2026);
    this.eventBus = getEventBus();
    this.tickCount = 0;
    this.initialized = false;

    // Scenario state
    this.activeScenario = 'normal';
    this.scenarioStartTime = 0;

    // Game loop
    this.gameLoop = new GameLoop({
      onFixedUpdate: this._onFixedUpdate.bind(this),
      onRender: this._onRender.bind(this)
    });

    // Match phases timeline (in simulation seconds)
    this.phaseTimeline = [
      { time: 0, phase: 'pre-match' },
      { time: 30, phase: 'first-half' },     // 30s sim = kickoff
      { time: 300, phase: 'half-time' },      // 5min sim = halftime
      { time: 360, phase: 'second-half' },    // 6min sim = second half
      { time: 630, phase: 'post-match' },     // 10.5min sim = full time
    ];
  }

  /**
   * Initialize the simulation engine.
   */
  initialize() {
    if (this.initialized) return;
    this.initialized = true;

    // Initialize crowd zones
    const zones = {};
    STADIUM_ZONES.forEach(zone => {
      zones[zone.id] = {
        id: zone.id,
        name: zone.name,
        density: this.rng.float(0.2, 0.5),
        trend: 'stable',
        flowRate: this.rng.float(0.1, 0.3),
        prediction: { min5: 0.4, min10: 0.45, min15: 0.5 }
      };
    });
    useCrowdStore.getState().updateBatch(zones);

    // Initialize volunteer data
    const volunteers = Array.from({ length: 156 }, (_, i) => ({
      id: `vol-${i + 1}`,
      name: `Volunteer ${i + 1}`,
      role: this.rng.pick(['Guide', 'Security', 'Medical Support', 'Accessibility Aid', 'Crowd Control', 'Information Desk']),
      status: this.rng.bool(0.9) ? 'active' : 'on-break',
      tasksCompleted: this.rng.int(0, 15),
      rating: this.rng.float(3.5, 5.0),
      location: this.rng.pick(STADIUM_ZONES).id,
      specialization: this.rng.pick(['crowd', 'medical', 'navigation', 'general'])
    }));
    useVolunteerStore.getState().setVolunteers(volunteers);

    // Generate initial leaderboard
    const leaderboard = [...volunteers]
      .sort((a, b) => b.tasksCompleted - a.tasksCompleted)
      .slice(0, 20)
      .map((v, i) => ({ ...v, rank: i + 1, score: v.tasksCompleted * 10 + Math.round(v.rating * 20) }));
    useVolunteerStore.getState().setLeaderboard(leaderboard);
  }

  /**
   * Start the simulation.
   */
  start() {
    this.initialize();
    this.gameLoop.start();
    useSimulationStore.getState().setRunning(true);
    getAgentManager().startAll();
  }

  /**
   * Pause the simulation.
   */
  pause() {
    this.gameLoop.pause();
    useSimulationStore.getState().setRunning(false);
  }

  /**
   * Resume the simulation.
   */
  resume() {
    this.gameLoop.resume();
    useSimulationStore.getState().setRunning(true);
  }

  /**
   * Stop the simulation.
   */
  stop() {
    this.gameLoop.stop();
    useSimulationStore.getState().setRunning(false);
    getAgentManager().stopAll();
  }

  /**
   * Set simulation speed.
   * @param {number} speed - 1, 2, 5, 10
   */
  setSpeed(speed) {
    this.gameLoop.setSpeed(speed);
    useSimulationStore.getState().setSpeed(speed);
  }

  /**
   * Trigger a named scenario.
   * @param {string} scenario
   */
  triggerScenario(scenario) {
    this.activeScenario = scenario;
    this.scenarioStartTime = this.gameLoop.simulationTime;

    useSimulationStore.getState().setScenario(scenario);

    switch (scenario) {
      case 'fire':
        this._triggerFire();
        break;
      case 'medical':
        this._triggerMedicalEmergency();
        break;
      case 'goal':
        this._triggerGoalCelebration();
        break;
      case 'rain':
        this._triggerHeavyRain();
        break;
      case 'halftime':
        this._triggerHalftime();
        break;
      case 'power-failure':
        this._triggerPowerFailure();
        break;
      case 'crowd-panic':
        this._triggerCrowdPanic();
        break;
      case 'normal':
        this.activeScenario = 'normal';
        break;
    }
  }

  /**
   * Get game loop metrics.
   */
  get metrics() {
    return this.gameLoop.metrics;
  }

  // ============================================================
  // Fixed Update — Called every 16.67ms (simulation time)
  // ============================================================
  _onFixedUpdate(dt, simTime) {
    this.tickCount++;

    // Update match time
    const simStore = useSimulationStore.getState();
    simStore.updateSimulationTime(simTime);
    simStore.setMatchTime(this.gameLoop.getFormattedTime());

    // Update match phase
    this._updateMatchPhase(simTime);

    // Run generators at reduced frequency for perf
    if (this.tickCount % 3 === 0) {
      this._generateCrowdData(simTime);
    }
    if (this.tickCount % 5 === 0) {
      this._generateAnalytics(simTime);
    }
    if (this.tickCount % 10 === 0) {
      this._generateWeather(simTime);
    }

    // Publish simulation tick
    this.eventBus.publish(EVENTS.SIMULATION_TICK, { dt, simTime, tickCount: this.tickCount }, PRIORITY.NORMAL);
  }

  // ============================================================
  // Render callback — visual interpolation
  // ============================================================
  _onRender(_alpha, _simTime) {
    // No-op for now — used by map animations
  }

  // ============================================================
  // Match phase management
  // ============================================================
  _updateMatchPhase(simTime) {
    const simSeconds = simTime / 1000;
    let currentPhase = 'pre-match';

    for (const entry of this.phaseTimeline) {
      if (simSeconds >= entry.time) {
        currentPhase = entry.phase;
      }
    }

    const store = useSimulationStore.getState();
    if (store.matchPhase !== currentPhase) {
      store.setMatchPhase(currentPhase);

      // Auto-trigger phase events
      if (currentPhase === 'half-time') {
        this._triggerHalftime();
      } else if (currentPhase === 'first-half' && simSeconds < 35) {
        // Goal at random time in first half
        if (this.rng.bool(0.3)) {
          setTimeout(() => this._triggerGoalCelebration(), this.rng.int(2000, 8000));
        }
      }
    }
  }

  // ============================================================
  // Data generators
  // ============================================================
  _generateCrowdData(simTime) {
    const crowdStore = useCrowdStore.getState();
    const matchPhase = useSimulationStore.getState().matchPhase;

    const updates = {};
    let totalDensity = 0;
    let hotspots = [];

    STADIUM_ZONES.forEach(zone => {
      const current = crowdStore.zones[zone.id] || { density: 0.3 };
      let baseDensity = current.density;

      // Phase-based adjustments
      if (matchPhase === 'pre-match' && zone.type === 'entry') {
        baseDensity = Math.min(1, baseDensity + this.rng.float(0.005, 0.02));
      } else if (matchPhase === 'half-time' && zone.type === 'facility') {
        baseDensity = Math.min(1, baseDensity + this.rng.float(0.01, 0.03));
      } else if (matchPhase === 'post-match' && zone.type === 'entry') {
        baseDensity = Math.min(1, baseDensity + this.rng.float(0.01, 0.04));
      }

      // Scenario-based adjustments
      if (this.activeScenario === 'fire') {
        baseDensity = Math.min(1, baseDensity + this.rng.float(0.02, 0.06));
      } else if (this.activeScenario === 'crowd-panic') {
        baseDensity = Math.min(1, baseDensity + this.rng.float(0.03, 0.08));
      }

      // Natural fluctuation
      const noise = this.rng.gaussian(0, 0.02);
      const newDensity = Math.max(0.05, Math.min(0.98, baseDensity + noise));

      const trend = newDensity > baseDensity + 0.01 ? 'rising' : newDensity < baseDensity - 0.01 ? 'falling' : 'stable';

      updates[zone.id] = {
        density: parseFloat(newDensity.toFixed(3)),
        trend,
        flowRate: parseFloat(this.rng.float(0.05, 0.4).toFixed(3)),
        prediction: {
          min5: parseFloat(Math.max(0, Math.min(1, newDensity + this.rng.float(-0.05, 0.1))).toFixed(3)),
          min10: parseFloat(Math.max(0, Math.min(1, newDensity + this.rng.float(-0.08, 0.15))).toFixed(3)),
          min15: parseFloat(Math.max(0, Math.min(1, newDensity + this.rng.float(-0.1, 0.2))).toFixed(3)),
        }
      };

      totalDensity += newDensity;
      if (newDensity > 0.75) {
        hotspots.push({ zoneId: zone.id, name: zone.name, density: newDensity });
      }
    });

    crowdStore.updateBatch(updates);
    crowdStore.setOverallDensity(parseFloat((totalDensity / STADIUM_ZONES.length).toFixed(3)));
    crowdStore.setHotspots(hotspots);

    // Generate heatmap data
    const heatmapData = STADIUM_ZONES.map(z => {
      const d = updates[z.id]?.density || 0.3;
      return [z.nodes[0], d];
    });
    crowdStore.setHeatmapData(heatmapData);

    // Crowd alerts
    hotspots.forEach(hs => {
      if (hs.density > 0.85) {
        this.eventBus.publish(EVENTS.CROWD_ALERT, {
          zoneId: hs.zoneId,
          zoneName: hs.name,
          density: hs.density,
          severity: hs.density > 0.9 ? 'critical' : 'high'
        }, PRIORITY.HIGH);
      }
    });
  }

  _generateAnalytics(simTime) {
    const store = useAnalyticsStore.getState();
    const timePoint = Math.floor(simTime / 1000);

    store.appendTimeSeries('traffic', { time: timePoint, value: this.rng.float(200, 800) });
    store.appendTimeSeries('crowd', { time: timePoint, value: useCrowdStore.getState().overallDensity * 100 });
    store.appendTimeSeries('energy', { time: timePoint, value: this.rng.float(40, 95) });
  }

  _generateWeather(simTime) {
    const store = useSimulationStore.getState();
    const w = store.weather;

    if (this.activeScenario === 'rain') {
      store.setWeather({
        ...w,
        condition: 'rain',
        rain: true,
        temp: Math.max(15, w.temp - 0.1),
        humidity: Math.min(95, w.humidity + 0.5),
        windSpeed: Math.min(30, w.windSpeed + this.rng.float(-0.5, 1))
      });
    } else {
      store.setWeather({
        ...w,
        temp: w.temp + this.rng.float(-0.1, 0.1),
        humidity: Math.max(30, Math.min(80, w.humidity + this.rng.float(-0.5, 0.5))),
        windSpeed: Math.max(0, Math.min(25, w.windSpeed + this.rng.float(-0.3, 0.3)))
      });
    }
  }

  // ============================================================
  // Scenario triggers
  // ============================================================
  _dispatchEmergency(busEvent, storeEvent, type, severity, zone, busDesc, storeDesc, extraPayload = {}) {
    this.eventBus.publish(busEvent, {
      zoneName: zone.name,
      severity,
      description: busDesc,
      ...extraPayload
    }, PRIORITY.CRITICAL);

    useEmergencyStore.getState().addEmergency({
      id: `emg-${type}-${Date.now()}`,
      type,
      severity,
      zone: zone.name,
      timestamp: Date.now(),
      description: busDesc,
      status: 'active'
    });

    useSimulationStore.getState().addEvent({
      type: storeEvent,
      description: storeDesc,
      timestamp: Date.now(),
      severity
    });
  }

  _triggerFire() {
    const zone = this.rng.pick(STADIUM_ZONES.filter(z => z.type !== 'transport'));
    this._dispatchEmergency(
      EVENTS.FIRE_DETECTED, 'FIRE_DETECTED', 'fire', 'critical', zone,
      `Fire detected in ${zone.name}. Evacuation recommended.`,
      `🔥 Fire detected in ${zone.name}`,
      { zoneId: zone.id, location: zone.nodes[0] }
    );
  }

  _triggerMedicalEmergency() {
    const zone = this.rng.pick(STADIUM_ZONES.filter(z => z.type === 'seating'));
    this._dispatchEmergency(
      EVENTS.MEDICAL_EMERGENCY, 'MEDICAL_EMERGENCY', 'medical', 'high', zone,
      `Medical emergency reported in ${zone.name}. Medical team dispatched.`,
      `🏥 Medical emergency in ${zone.name}`,
      { zoneId: zone.id }
    );
  }

  _triggerGoalCelebration() {
    const team = this.rng.pick(['Home', 'Away']);
    const score = useSimulationStore.getState().matchScore;
    const newScore = team === 'Home'
      ? { home: score.home + 1, away: score.away }
      : { home: score.home, away: score.away + 1 };

    useSimulationStore.getState().setMatchScore(newScore);

    this.eventBus.publish(EVENTS.GOAL_CELEBRATION, {
      team,
      score: newScore,
      description: `GOAL! ${team} scores! ${newScore.home}-${newScore.away}`
    }, PRIORITY.NORMAL);

    useSimulationStore.getState().addEvent({
      type: 'GOAL_CELEBRATION',
      description: `⚽ GOAL! ${team} scores! ${newScore.home}-${newScore.away}`,
      timestamp: Date.now(),
      severity: 'low'
    });
  }

  _triggerHeavyRain() {
    const weather = useSimulationStore.getState().weather;
    useSimulationStore.getState().setWeather({
      ...weather,
      condition: 'rain',
      rain: true,
      humidity: 90,
      windSpeed: 20
    });

    this.eventBus.publish(EVENTS.HEAVY_RAIN, {
      description: 'Heavy rain detected. Covered routes recommended.',
      impact: 'Slower movement, wet surfaces'
    }, PRIORITY.NORMAL);

    useSimulationStore.getState().addEvent({
      type: 'HEAVY_RAIN',
      description: '🌧️ Heavy rain detected — covered routes recommended',
      timestamp: Date.now(),
      severity: 'medium'
    });
  }

  _triggerHalftime() {
    this.eventBus.publish(EVENTS.SIMULATION_TICK, {
      phase: 'half-time',
      description: 'Halftime — expect food court and washroom rushes'
    }, PRIORITY.NORMAL);

    useSimulationStore.getState().addEvent({
      type: 'HALFTIME',
      description: '⏸️ Halftime break — food court & washroom rushes expected',
      timestamp: Date.now(),
      severity: 'medium'
    });
  }

  _triggerPowerFailure() {
    this._dispatchEmergency(
      EVENTS.POWER_FAILURE, 'POWER_FAILURE', 'power', 'critical', { name: 'Zone B' },
      'Power failure detected. Backup generators activating in 15 seconds.',
      '⚡ Power failure in Zone B — backup generators activating',
      { affected: ['lighting-zone-b', 'scoreboard'] }
    );
  }

  _triggerCrowdPanic() {
    this.eventBus.publish(EVENTS.CROWD_ALERT, {
      severity: 'critical',
      description: 'Crowd panic detected — multiple zones at critical density',
      zones: STADIUM_ZONES.filter(z => z.type === 'seating').map(z => z.id)
    }, PRIORITY.CRITICAL);

    useSimulationStore.getState().addEvent({
      type: 'CROWD_PANIC',
      description: '🚨 Crowd panic detected — initiating crowd control protocols',
      timestamp: Date.now(),
      severity: 'critical'
    });
  }
}

// Singleton
let _engine = null;
export function getSimulationEngine() {
  if (!_engine) {
    _engine = new SimulationEngine();
  }
  return _engine;
}
