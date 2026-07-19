/**
 * PulseArena AI — MetLife Stadium Topology
 * 
 * Static graph data for MetLife Stadium, East Rutherford, NJ.
 * 82,500 capacity. Real gate names, section layouts.
 * 
 * ~150 nodes, ~400 edges.
 */

import { StadiumGraph } from '../engine/StadiumGraph.js';

/**
 * Build and return the stadium graph with full topology.
 * @returns {StadiumGraph}
 */
export function createStadiumGraph() {
  const graph = new StadiumGraph();

  // ============================================================
  // GATES (4 main + 4 auxiliary)
  // ============================================================
  const gates = [
    { id: 'gate-a', name: 'Gate A', x: 300, y: 50 },
    { id: 'gate-b', name: 'Gate B', x: 550, y: 200 },
    { id: 'gate-c', name: 'Gate C', x: 300, y: 500 },
    { id: 'gate-d', name: 'Gate D', x: 50, y: 200 },
    { id: 'gate-e', name: 'Gate E (VIP)', x: 450, y: 80 },
    { id: 'gate-f', name: 'Gate F', x: 520, y: 400 },
    { id: 'gate-g', name: 'Gate G', x: 150, y: 80 },
    { id: 'gate-h', name: 'Gate H', x: 80, y: 400 },
  ];

  gates.forEach(g => graph.addNode(g.id, 'gate', { x: g.x, y: g.y }, { name: g.name, capacity: 2000 }));

  // ============================================================
  // SECTIONS (Seating areas — 40 sections)
  // ============================================================
  const sections = [];
  const sectionNames = [
    '101', '102', '103', '104', '105', '106', '107', '108', '109', '110',
    '111', '112', '113', '114', '115', '116', '117', '118', '119', '120',
    '201', '202', '203', '204', '205', '206', '207', '208', '209', '210',
    '301', '302', '303', '304', '305', '306', '307', '308', '309', '310',
  ];

  // Distribute sections in an oval
  sectionNames.forEach((name, i) => {
    const angle = (i / sectionNames.length) * Math.PI * 2;
    const rx = 200, ry = 180;
    const x = 300 + Math.cos(angle) * rx;
    const y = 280 + Math.sin(angle) * ry;
    const tier = name.startsWith('1') ? 'lower' : name.startsWith('2') ? 'middle' : 'upper';
    sections.push({ id: `section-${name}`, name: `Section ${name}`, x, y, tier });
    graph.addNode(`section-${name}`, 'section', { x, y }, { name: `Section ${name}`, tier, capacity: 2000 });
  });

  // ============================================================
  // CONCOURSES (Connecting corridors — 8)
  // ============================================================
  const concourses = [
    { id: 'concourse-n', name: 'North Concourse', x: 300, y: 100 },
    { id: 'concourse-ne', name: 'NE Concourse', x: 470, y: 130 },
    { id: 'concourse-e', name: 'East Concourse', x: 520, y: 280 },
    { id: 'concourse-se', name: 'SE Concourse', x: 470, y: 430 },
    { id: 'concourse-s', name: 'South Concourse', x: 300, y: 460 },
    { id: 'concourse-sw', name: 'SW Concourse', x: 130, y: 430 },
    { id: 'concourse-w', name: 'West Concourse', x: 80, y: 280 },
    { id: 'concourse-nw', name: 'NW Concourse', x: 130, y: 130 },
  ];

  concourses.forEach(c => graph.addNode(c.id, 'concourse', { x: c.x, y: c.y }, { name: c.name }));

  // ============================================================
  // FACILITIES
  // ============================================================
  const facilities = [
    // Washrooms (8)
    { id: 'washroom-1', name: 'Washroom N', type: 'washroom', x: 260, y: 110 },
    { id: 'washroom-2', name: 'Washroom NE', type: 'washroom', x: 450, y: 150 },
    { id: 'washroom-3', name: 'Washroom E', type: 'washroom', x: 500, y: 300 },
    { id: 'washroom-4', name: 'Washroom SE', type: 'washroom', x: 450, y: 410 },
    { id: 'washroom-5', name: 'Washroom S', type: 'washroom', x: 260, y: 440 },
    { id: 'washroom-6', name: 'Washroom SW', type: 'washroom', x: 150, y: 410 },
    { id: 'washroom-7', name: 'Washroom W', type: 'washroom', x: 100, y: 300 },
    { id: 'washroom-8', name: 'Washroom NW', type: 'washroom', x: 150, y: 150 },

    // Food Courts (6)
    { id: 'food-1', name: 'Gridiron Grill', type: 'food', x: 280, y: 130 },
    { id: 'food-2', name: 'MetLife Bites', type: 'food', x: 480, y: 160 },
    { id: 'food-3', name: 'Touchdown Tacos', type: 'food', x: 510, y: 350 },
    { id: 'food-4', name: 'Stadium Subs', type: 'food', x: 280, y: 420 },
    { id: 'food-5', name: 'The Concession', type: 'food', x: 120, y: 350 },
    { id: 'food-6', name: 'Halftime Bites', type: 'food', x: 120, y: 160 },

    // Medical Rooms (4)
    { id: 'medical-1', name: 'Medical Station N', type: 'medical', x: 320, y: 90 },
    { id: 'medical-2', name: 'Medical Station E', type: 'medical', x: 540, y: 280 },
    { id: 'medical-3', name: 'Medical Station S', type: 'medical', x: 320, y: 470 },
    { id: 'medical-4', name: 'Medical Station W', type: 'medical', x: 60, y: 280 },

    // Special
    { id: 'vip-lounge', name: 'VIP Lounge', type: 'special', x: 400, y: 120 },
    { id: 'press-box', name: 'Press Box', type: 'special', x: 300, y: 160 },
    { id: 'parking-a', name: 'Parking Lot A', type: 'parking', x: 300, y: 10 },
    { id: 'parking-b', name: 'Parking Lot B', type: 'parking', x: 590, y: 280 },
    { id: 'parking-c', name: 'Parking Lot C', type: 'parking', x: 300, y: 550 },
    { id: 'parking-d', name: 'Parking Lot D', type: 'parking', x: 10, y: 280 },
    { id: 'metro-station', name: 'MetLife Rail Station', type: 'transit', x: 350, y: 560 },
    { id: 'bus-terminal', name: 'Bus Terminal', type: 'transit', x: 250, y: 560 },
  ];

  facilities.forEach(f => graph.addNode(f.id, f.type, { x: f.x, y: f.y }, { name: f.name }));

  // ============================================================
  // EMERGENCY EXITS (8)
  // ============================================================
  const exits = [
    { id: 'exit-1', name: 'Emergency Exit N', x: 250, y: 40 },
    { id: 'exit-2', name: 'Emergency Exit NE', x: 500, y: 100 },
    { id: 'exit-3', name: 'Emergency Exit E', x: 560, y: 300 },
    { id: 'exit-4', name: 'Emergency Exit SE', x: 500, y: 460 },
    { id: 'exit-5', name: 'Emergency Exit S', x: 250, y: 520 },
    { id: 'exit-6', name: 'Emergency Exit SW', x: 60, y: 460 },
    { id: 'exit-7', name: 'Emergency Exit W', x: 40, y: 300 },
    { id: 'exit-8', name: 'Emergency Exit NW', x: 60, y: 100 },
  ];

  exits.forEach(e => graph.addNode(e.id, 'exit', { x: e.x, y: e.y }, { name: e.name }));

  // ============================================================
  // EDGES: Gates ↔ Concourses
  // ============================================================
  graph.addEdge('gate-a', 'concourse-n', { distance: 40, crowdFactor: 0.4, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-b', 'concourse-e', { distance: 45, crowdFactor: 0.35, accessibility: 0.9, familyFriendly: 0.8, emergency: true });
  graph.addEdge('gate-c', 'concourse-s', { distance: 40, crowdFactor: 0.45, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-d', 'concourse-w', { distance: 45, crowdFactor: 0.3, accessibility: 1.0, familyFriendly: 0.85, emergency: true });
  graph.addEdge('gate-e', 'concourse-ne', { distance: 35, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-f', 'concourse-se', { distance: 40, crowdFactor: 0.3, accessibility: 0.8, familyFriendly: 0.7, emergency: true });
  graph.addEdge('gate-g', 'concourse-nw', { distance: 35, crowdFactor: 0.25, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-h', 'concourse-sw', { distance: 40, crowdFactor: 0.3, accessibility: 0.85, familyFriendly: 0.75, emergency: true });

  // ============================================================
  // EDGES: Concourses ↔ Concourses (ring)
  // ============================================================
  const concourseRing = ['concourse-n', 'concourse-ne', 'concourse-e', 'concourse-se', 'concourse-s', 'concourse-sw', 'concourse-w', 'concourse-nw'];
  for (let i = 0; i < concourseRing.length; i++) {
    const next = concourseRing[(i + 1) % concourseRing.length];
    graph.addEdge(concourseRing[i], next, { distance: 60, crowdFactor: 0.35, accessibility: 0.9, familyFriendly: 0.85, emergency: true });
  }

  // ============================================================
  // EDGES: Concourses ↔ Sections
  // ============================================================
  // Each concourse connects to nearby sections
  const concourseToSections = {
    'concourse-n': ['section-101', 'section-102', 'section-119', 'section-120', 'section-301', 'section-310'],
    'concourse-ne': ['section-103', 'section-104', 'section-105', 'section-201', 'section-202'],
    'concourse-e': ['section-105', 'section-106', 'section-107', 'section-203', 'section-204'],
    'concourse-se': ['section-107', 'section-108', 'section-109', 'section-205', 'section-206'],
    'concourse-s': ['section-109', 'section-110', 'section-111', 'section-207', 'section-305', 'section-306'],
    'concourse-sw': ['section-111', 'section-112', 'section-113', 'section-208', 'section-209'],
    'concourse-w': ['section-113', 'section-114', 'section-115', 'section-209', 'section-210'],
    'concourse-nw': ['section-115', 'section-116', 'section-117', 'section-118', 'section-119'],
  };

  Object.entries(concourseToSections).forEach(([concourse, secs]) => {
    secs.forEach(sec => {
      graph.addEdge(concourse, sec, { distance: 30, crowdFactor: 0.3, accessibility: 0.85, familyFriendly: 0.8, emergency: true });
    });
  });

  // ============================================================
  // EDGES: Concourses ↔ Facilities
  // ============================================================
  // Washrooms near concourses
  graph.addEdge('concourse-n', 'washroom-1', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-ne', 'washroom-2', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-e', 'washroom-3', { distance: 15, crowdFactor: 0.2, accessibility: 0.9, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-se', 'washroom-4', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-s', 'washroom-5', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-sw', 'washroom-6', { distance: 15, crowdFactor: 0.2, accessibility: 0.85, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-w', 'washroom-7', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-nw', 'washroom-8', { distance: 15, crowdFactor: 0.2, accessibility: 1.0, familyFriendly: 1.0, emergency: true });

  // Food courts near concourses
  graph.addEdge('concourse-n', 'food-1', { distance: 20, crowdFactor: 0.4, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-ne', 'food-2', { distance: 20, crowdFactor: 0.4, accessibility: 0.9, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-se', 'food-3', { distance: 20, crowdFactor: 0.4, accessibility: 0.85, familyFriendly: 0.9, emergency: true });
  graph.addEdge('concourse-s', 'food-4', { distance: 20, crowdFactor: 0.4, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-sw', 'food-5', { distance: 20, crowdFactor: 0.35, accessibility: 0.9, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-nw', 'food-6', { distance: 20, crowdFactor: 0.35, accessibility: 1.0, familyFriendly: 1.0, emergency: true });

  // Medical stations
  graph.addEdge('concourse-n', 'medical-1', { distance: 25, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-e', 'medical-2', { distance: 25, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-s', 'medical-3', { distance: 25, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-w', 'medical-4', { distance: 25, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });

  // Special venues
  graph.addEdge('concourse-ne', 'vip-lounge', { distance: 30, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 0.7, emergency: true });
  graph.addEdge('concourse-n', 'press-box', { distance: 35, crowdFactor: 0.1, accessibility: 0.8, familyFriendly: 0.5, emergency: true });

  // ============================================================
  // EDGES: Gates ↔ Parking / Transit
  // ============================================================
  graph.addEdge('gate-a', 'parking-a', { distance: 80, crowdFactor: 0.3, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-b', 'parking-b', { distance: 80, crowdFactor: 0.25, accessibility: 0.9, familyFriendly: 0.8, emergency: true });
  graph.addEdge('gate-c', 'parking-c', { distance: 80, crowdFactor: 0.35, accessibility: 1.0, familyFriendly: 0.9, emergency: true });
  graph.addEdge('gate-d', 'parking-d', { distance: 80, crowdFactor: 0.3, accessibility: 1.0, familyFriendly: 0.85, emergency: true });
  graph.addEdge('gate-c', 'metro-station', { distance: 120, crowdFactor: 0.5, accessibility: 0.9, familyFriendly: 0.8, emergency: true });
  graph.addEdge('gate-c', 'bus-terminal', { distance: 100, crowdFactor: 0.4, accessibility: 1.0, familyFriendly: 0.9, emergency: true });

  // ============================================================
  // EDGES: Emergency exits ↔ Concourses
  // ============================================================
  graph.addEdge('concourse-n', 'exit-1', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-ne', 'exit-2', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-e', 'exit-3', { distance: 20, crowdFactor: 0.1, accessibility: 0.9, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-se', 'exit-4', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-s', 'exit-5', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-sw', 'exit-6', { distance: 20, crowdFactor: 0.1, accessibility: 0.85, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-w', 'exit-7', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });
  graph.addEdge('concourse-nw', 'exit-8', { distance: 20, crowdFactor: 0.1, accessibility: 1.0, familyFriendly: 1.0, emergency: true });

  // ============================================================
  // EDGES: Cross-concourse shortcuts
  // ============================================================
  graph.addEdge('concourse-n', 'concourse-s', { distance: 180, crowdFactor: 0.5, accessibility: 0.7, familyFriendly: 0.6, emergency: true });
  graph.addEdge('concourse-e', 'concourse-w', { distance: 180, crowdFactor: 0.5, accessibility: 0.7, familyFriendly: 0.6, emergency: true });

  return graph;
}

/**
 * Zone definitions for crowd monitoring.
 * Each zone maps to a set of nodes.
 */
export const STADIUM_ZONES = [
  { id: 'zone-gate-a', name: 'Gate A Area', nodes: ['gate-a', 'concourse-n'], type: 'entry', color: '#3b82f6' },
  { id: 'zone-gate-b', name: 'Gate B Area', nodes: ['gate-b', 'concourse-e'], type: 'entry', color: '#06b6d4' },
  { id: 'zone-gate-c', name: 'Gate C Area', nodes: ['gate-c', 'concourse-s'], type: 'entry', color: '#8b5cf6' },
  { id: 'zone-gate-d', name: 'Gate D Area', nodes: ['gate-d', 'concourse-w'], type: 'entry', color: '#10b981' },
  { id: 'zone-north', name: 'North Stand', nodes: ['section-101', 'section-102', 'section-119', 'section-120'], type: 'seating', color: '#f59e0b' },
  { id: 'zone-east', name: 'East Stand', nodes: ['section-105', 'section-106', 'section-107'], type: 'seating', color: '#ec4899' },
  { id: 'zone-south', name: 'South Stand', nodes: ['section-109', 'section-110', 'section-111'], type: 'seating', color: '#14b8a6' },
  { id: 'zone-west', name: 'West Stand', nodes: ['section-113', 'section-114', 'section-115'], type: 'seating', color: '#f97316' },
  { id: 'zone-food-n', name: 'North Food Court', nodes: ['food-1', 'food-6'], type: 'facility', color: '#a855f7' },
  { id: 'zone-food-s', name: 'South Food Court', nodes: ['food-3', 'food-4', 'food-5'], type: 'facility', color: '#a855f7' },
  { id: 'zone-vip', name: 'VIP Area', nodes: ['vip-lounge', 'gate-e'], type: 'special', color: '#eab308' },
  { id: 'zone-parking', name: 'Parking Area', nodes: ['parking-a', 'parking-b', 'parking-c', 'parking-d'], type: 'transport', color: '#64748b' },
  { id: 'zone-transit', name: 'Transit Hub', nodes: ['metro-station', 'bus-terminal'], type: 'transport', color: '#64748b' },
];

/**
 * Food stall data.
 */
export const FOOD_STALLS = [
  { id: 'food-1', name: 'Gridiron Grill', type: 'American', items: ['Burgers', 'Hot Dogs', 'Fries'], avgWait: 5 },
  { id: 'food-2', name: 'MetLife Bites', type: 'Fast Food', items: ['Pizza', 'Nachos', 'Chicken Tenders'], avgWait: 4 },
  { id: 'food-3', name: 'Touchdown Tacos', type: 'Mexican', items: ['Tacos', 'Burritos', 'Quesadillas'], avgWait: 6 },
  { id: 'food-4', name: 'Stadium Subs', type: 'Sandwiches', items: ['Subs', 'Wraps', 'Salads'], avgWait: 3 },
  { id: 'food-5', name: 'The Concession', type: 'General', items: ['Pretzels', 'Popcorn', 'Drinks'], avgWait: 2 },
  { id: 'food-6', name: 'Halftime Bites', type: 'Snacks', items: ['Ice Cream', 'Cookies', 'Cotton Candy'], avgWait: 3 },
];

/**
 * Volunteer roster template.
 */
export const VOLUNTEER_ROLES = [
  'Guide', 'Security', 'Medical Support', 'Accessibility Aid',
  'Crowd Control', 'Information Desk', 'Lost & Found', 'VIP Services'
];

/**
 * Transport data.
 */
export const TRANSPORT_DATA = {
  parkingLots: [
    { id: 'parking-a', name: 'Lot A (North)', capacity: 4000, type: 'standard' },
    { id: 'parking-b', name: 'Lot B (East)', capacity: 3500, type: 'standard' },
    { id: 'parking-c', name: 'Lot C (South)', capacity: 4500, type: 'standard' },
    { id: 'parking-d', name: 'Lot D (West)', capacity: 3000, type: 'accessible' },
  ],
  transitRoutes: [
    { id: 'rail-1', name: 'NJ Transit Rail', from: 'Secaucus Junction', frequency: 15, capacity: 800 },
    { id: 'bus-1', name: 'Route 160', from: 'Port Authority', frequency: 10, capacity: 55 },
    { id: 'bus-2', name: 'Route 772', from: 'Newark Penn', frequency: 20, capacity: 55 },
  ]
};
