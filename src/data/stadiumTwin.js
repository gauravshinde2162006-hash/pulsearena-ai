export const TWIN_ZONES = [
  // THE FIELD (Realistic Football Field)
  { id: 'field', name: 'Field', type: 'field', d: 'M 250 200 L 550 200 C 560 200, 570 210, 570 220 L 570 380 C 570 390, 560 400, 550 400 L 250 400 C 240 400, 230 390, 230 380 L 230 220 C 230 210, 240 200, 250 200 Z' },
  
  // LOWER BOWL SEATING (100 Level)
  { id: 'sec-101', name: 'Section 101', type: 'seating', d: 'M 250 190 L 350 190 L 340 150 L 220 150 Z' },
  { id: 'sec-102', name: 'Section 102', type: 'seating', d: 'M 355 190 L 445 190 L 460 150 L 345 150 Z' },
  { id: 'sec-103', name: 'Section 103', type: 'seating', d: 'M 450 190 L 550 190 L 580 150 L 465 150 Z' },
  { id: 'sec-104', name: 'Section 104', type: 'seating', d: 'M 560 200 L 585 160 L 630 220 L 585 240 Z' },
  { id: 'sec-105', name: 'Section 105', type: 'seating', d: 'M 585 245 L 630 225 L 630 375 L 585 355 Z' },
  { id: 'sec-106', name: 'Section 106', type: 'seating', d: 'M 580 360 L 630 380 L 585 440 L 560 400 Z' },
  { id: 'sec-107', name: 'Section 107', type: 'seating', d: 'M 450 410 L 550 410 L 580 450 L 465 450 Z' },
  { id: 'sec-108', name: 'Section 108', type: 'seating', d: 'M 355 410 L 445 410 L 460 450 L 345 450 Z' },
  { id: 'sec-109', name: 'Section 109', type: 'seating', d: 'M 250 410 L 350 410 L 340 450 L 220 450 Z' },
  { id: 'sec-110', name: 'Section 110', type: 'seating', d: 'M 240 400 L 215 440 L 170 380 L 215 360 Z' },
  { id: 'sec-111', name: 'Section 111', type: 'seating', d: 'M 215 355 L 170 375 L 170 225 L 215 245 Z' },
  { id: 'sec-112', name: 'Section 112', type: 'seating', d: 'M 220 200 L 170 220 L 215 160 L 240 200 Z' },

  // UPPER BOWL SEATING (300 Level)
  { id: 'sec-301', name: 'Section 301', type: 'seating', d: 'M 210 140 L 340 140 L 330 80 L 170 80 Z' },
  { id: 'sec-302', name: 'Section 302', type: 'seating', d: 'M 345 140 L 455 140 L 470 80 L 335 80 Z' },
  { id: 'sec-303', name: 'Section 303', type: 'seating', d: 'M 460 140 L 590 140 L 630 80 L 475 80 Z' },
  { id: 'sec-304', name: 'Section 304', type: 'seating', d: 'M 640 220 L 595 150 L 680 110 L 690 200 Z' },
  { id: 'sec-305', name: 'Section 305', type: 'seating', d: 'M 640 225 L 690 205 L 690 395 L 640 375 Z' },
  { id: 'sec-306', name: 'Section 306', type: 'seating', d: 'M 595 450 L 640 380 L 690 400 L 680 490 Z' },
  { id: 'sec-307', name: 'Section 307', type: 'seating', d: 'M 460 460 L 590 460 L 630 520 L 475 520 Z' },
  { id: 'sec-308', name: 'Section 308', type: 'seating', d: 'M 345 460 L 455 460 L 470 520 L 335 520 Z' },
  { id: 'sec-309', name: 'Section 309', type: 'seating', d: 'M 210 460 L 340 460 L 330 520 L 170 520 Z' },
  { id: 'sec-310', name: 'Section 310', type: 'seating', d: 'M 205 450 L 160 380 L 110 400 L 120 490 Z' },
  { id: 'sec-311', name: 'Section 311', type: 'seating', d: 'M 160 225 L 110 205 L 110 395 L 160 375 Z' },
  { id: 'sec-312', name: 'Section 312', type: 'seating', d: 'M 160 220 L 205 150 L 120 110 L 110 200 Z' },

  // VIP & Lounges (Hovering between 100 and 300)
  { id: 'vip-north', name: 'North VIP Suite', type: 'vip', d: 'M 345 142 L 455 142 L 455 148 L 345 148 Z' },
  { id: 'vip-south', name: 'South VIP Suite', type: 'vip', d: 'M 345 452 L 455 452 L 455 458 L 345 458 Z' },

  // Concourses
  { id: 'concourse-n', name: 'North Concourse', type: 'concourse', d: 'M 170 75 L 630 75 L 630 45 L 170 45 Z' },
  { id: 'concourse-s', name: 'South Concourse', type: 'concourse', d: 'M 170 525 L 630 525 L 630 555 L 170 555 Z' },
  { id: 'concourse-e', name: 'East Concourse', type: 'concourse', d: 'M 695 200 L 695 400 L 725 400 L 725 200 Z' },
  { id: 'concourse-w', name: 'West Concourse', type: 'concourse', d: 'M 75 200 L 75 400 L 105 400 L 105 200 Z' },

  // Gates & Entrances
  { id: 'gate-n', name: 'Gate N (Main)', type: 'gate', d: 'M 380 25 L 420 25 L 420 45 L 380 45 Z' },
  { id: 'gate-s', name: 'Gate S', type: 'gate', d: 'M 380 555 L 420 555 L 420 575 L 380 575 Z' },
  { id: 'gate-e', name: 'Gate E', type: 'gate', d: 'M 725 280 L 745 280 L 745 320 L 725 320 Z' },
  { id: 'gate-w', name: 'Gate W', type: 'gate', d: 'M 55 280 L 75 280 L 75 320 L 55 320 Z' },

  // Food Courts
  { id: 'food-ne', name: 'NE Food Court', type: 'food', d: 'M 635 45 L 680 45 L 695 200 L 635 140 Z' },
  { id: 'food-sw', name: 'SW Food Court', type: 'food', d: 'M 165 555 L 120 555 L 105 400 L 165 460 Z' },

  // Washrooms
  { id: 'wc-n', name: 'North Washrooms', type: 'washroom', d: 'M 300 50 L 330 50 L 330 70 L 300 70 Z' },
  { id: 'wc-s', name: 'South Washrooms', type: 'washroom', d: 'M 470 530 L 500 530 L 500 550 L 470 550 Z' },

  // Medical
  { id: 'med-1', name: 'Medical Center E', type: 'medical', d: 'M 695 230 L 715 230 L 715 250 L 695 250 Z' },
  { id: 'med-2', name: 'Medical Center W', type: 'medical', d: 'M 85 350 L 105 350 L 105 370 L 85 370 Z' },

  // Security
  { id: 'sec-hq', name: 'Security HQ', type: 'security', d: 'M 350 45 L 380 45 L 380 75 L 350 75 Z' },

  // Parking Lots
  { id: 'park-n', name: 'North Parking Lot', type: 'parking', d: 'M 200 -30 L 600 -30 L 600 20 L 200 20 Z' },
  { id: 'park-s', name: 'South Parking Lot', type: 'parking', d: 'M 200 580 L 600 580 L 600 630 L 200 630 Z' },
  { id: 'park-e', name: 'VIP East Parking', type: 'parking', d: 'M 750 200 L 780 200 L 780 400 L 750 400 Z' },
];

export const TWIN_EDGES = [
  // Defined paths for particle movement
  { from: 'gate-n', to: 'concourse-n' },
  { from: 'gate-s', to: 'concourse-s' },
  { from: 'gate-e', to: 'concourse-e' },
  { from: 'gate-w', to: 'concourse-w' },
  
  { from: 'concourse-n', to: 'sec-102' },
  { from: 'concourse-n', to: 'sec-302' },
  { from: 'concourse-n', to: 'food-ne' },
  
  { from: 'concourse-s', to: 'sec-108' },
  { from: 'concourse-s', to: 'sec-308' },
  { from: 'concourse-s', to: 'food-sw' },
  
  { from: 'park-n', to: 'gate-n' },
  { from: 'park-s', to: 'gate-s' },
  { from: 'park-e', to: 'gate-e' },
  
  { from: 'sec-102', to: 'field' },
  { from: 'sec-108', to: 'field' }
];

export const GET_ZONE_CENTER = (pathString) => {
  const coords = pathString.match(/-?\d+/g);
  if (!coords) return { x: 400, y: 300 };
  let sx = 0, sy = 0, count = 0;
  for (let i = 0; i < coords.length; i += 2) {
    sx += parseInt(coords[i]);
    sy += parseInt(coords[i+1]);
    count++;
  }
  return { x: sx / count, y: sy / count };
};
