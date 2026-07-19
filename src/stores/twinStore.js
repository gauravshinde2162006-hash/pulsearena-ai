import { create } from 'zustand';
import { TWIN_ZONES } from '../data/stadiumTwin';

export const useTwinStore = create((set, get) => ({
  zones: {},
  predictionMode: 'current', // current | 15m | 30m | 60m
  isEmergencyMode: false,
  activeLayers: {
    density: true,
    security: false,
    medical: false,
    food: false,
    emergency: false,
  },

  setPredictionMode: (mode) => set({ predictionMode: mode }),
  toggleLayer: (layer) => set((state) => ({ 
    activeLayers: { ...state.activeLayers, [layer]: !state.activeLayers[layer] } 
  })),
  setEmergencyMode: (active) => set({ isEmergencyMode: active }),
  
  // Data updates from simulation
  updateTwinData: (simTime) => {
    // Generate realistic data for all 24 zones
    const newZones = {};
    const predictionMultiplier = get().predictionMode === '15m' ? 1.2 : get().predictionMode === '30m' ? 1.5 : get().predictionMode === '60m' ? 1.8 : 1.0;
    
    TWIN_ZONES.forEach(z => {
      // Base density with some noise, multiplied by prediction mode
      let density = (Math.sin(simTime / 10000 + z.id.length) * 0.4 + 0.5) * predictionMultiplier;
      if (density > 1) density = 1;
      if (density < 0) density = 0.05;

      newZones[z.id] = {
        id: z.id,
        name: z.name,
        density,
        occupancy: Math.floor(density * 1000),
        capacity: 1000,
        waitTime: Math.floor(density * 15),
        nearestGate: 'Gate N',
        nearestWashroom: 'North Washrooms',
        nearestFood: 'NE Food Court',
        riskLevel: density > 0.8 ? 'High' : density > 0.5 ? 'Medium' : 'Low',
        expectedDensity: Math.min(1, density * 1.2),
        avgSpeed: Math.max(0.2, 1.5 - density),
        temperature: 72 + Math.floor(density * 5),
        alerts: density > 0.9 ? [`High congestion in ${z.name}`] : [],
        securityNearby: Math.floor(Math.random() * 5),
        medicalNearby: Math.floor(Math.random() * 2),
        foodQueue: Math.floor(density * 40),
        wcQueue: Math.floor(density * 20)
      };
    });

    set({ zones: newZones });
  }
}));
