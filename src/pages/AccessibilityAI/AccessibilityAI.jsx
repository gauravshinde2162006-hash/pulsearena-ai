import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { Accessibility, Volume2, Key, MapPin } from 'lucide-react';

export default function AccessibilityAI() {
  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Accessibility AI</h1>
          <p className="page-subtitle">Inclusive routing, audio beacons, and dedicated support</p>
        </div>
      </header>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard variant="heavy">
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} className="text-accent" /> Wheelchair Routing
          </h3>
          <p className="text-muted" style={{ fontSize: '14px', lineHeight: 1.6 }}>
            A* pathfinder is actively preferring ramps, elevators, and wide corridors. Avoids Zone E due to broken elevator (logged by Maintenance).
          </p>
          <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(59,130,246,0.1)', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
            <strong>Active Reroutes:</strong> 42 fans currently using accessible paths.
          </div>
        </GlassCard>

        <GlassCard variant="heavy">
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 size={18} className="text-success" /> Audio Beacons
          </h3>
          <p className="text-muted" style={{ fontSize: '14px', lineHeight: 1.6 }}>
            BLE Audio beacons at all gates and concourse intersections are functioning nominally.
          </p>
          <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
            <span style={{ background: '#10b981', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>Gate A (Online)</span>
            <span style={{ background: '#10b981', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>Gate B (Online)</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
