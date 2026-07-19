import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { DigitalTwinCanvas } from '../../components/digital-twin/DigitalTwinCanvas';
import { TwinControls } from '../../components/digital-twin/TwinControls';
import { AIInsightsFeed } from '../../components/digital-twin/AIInsightsFeed';
import { InteractiveTooltip } from '../../components/digital-twin/InteractiveTooltip';
import { TwinSidePanel } from '../../components/digital-twin/TwinSidePanel';
import { useTwinStore } from '../../stores/twinStore';
import { Activity } from 'lucide-react';
import './DigitalTwin.css';

export default function DigitalTwin() {
  const { updateTwinData, zones } = useTwinStore();
  
  const [hoveredZoneId, setHoveredZoneId] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeZoneId, setActiveZoneId] = useState(null);

  // Core Simulation Loop for the Twin
  useEffect(() => {
    let lastTime = performance.now();
    let frameId;
    let tickCount = 0;

    const loop = (time) => {
      const dt = time - lastTime;
      lastTime = time;
      
      // Update zone data every ~2 seconds (approx 120 frames)
      tickCount++;
      if (tickCount >= 120) {
        updateTwinData(time);
        tickCount = 0;
      }

      frameId = requestAnimationFrame(loop);
    };

    // Initial data hydration
    updateTwinData(performance.now());
    frameId = requestAnimationFrame(loop);
    
    return () => cancelAnimationFrame(frameId);
  }, [updateTwinData]);

  const handleHover = (id, event) => {
    setHoveredZoneId(id);
    if (event) {
      setMousePos({ x: event.clientX, y: event.clientY });
    }
  };

  const handleClick = (id) => {
    setActiveZoneId(id);
  };

  return (
    <div className="page-container fade-in dt-container" style={{ position: 'relative' }}>
      <header className="page-header" style={{ marginBottom: '16px' }}>
        <div>
          <h1 className="page-title text-display">Enterprise Digital Twin</h1>
          <p className="page-subtitle">Real-time simulation, predictive flow, and AI insights</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '12px', fontWeight: 'bold' }}>
          <span className="status-dot green"></span> MODEL LIVE
        </div>
      </header>

      <div className="dt-layout" style={{ position: 'relative', height: 'calc(100vh - 160px)', overflow: 'hidden', padding: 0 }}>
        
        {/* Absolute Full Bleed Canvas View */}
        <div className="dt-main-view" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1, background: '#020617' }}>
          <DigitalTwinCanvas 
            width={1200} 
            height={800} 
            onHoverSection={handleHover}
            onClickSection={handleClick}
          />
        </div>

        {/* Floating Left Side: Controls & Insights */}
        <div className="dt-sidebar-left" style={{ position: 'absolute', top: '20px', left: '20px', width: '350px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', maxHeight: 'calc(100vh - 200px)', zIndex: 10, padding: '24px', background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xl)' }}>
          <TwinControls />
          
          <div style={{ marginTop: '10px' }}>
            <h3 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Activity size={16} /> AI Insights Feed
            </h3>
            <AIInsightsFeed />
          </div>
        </div>

      </div>

      {/* Floating Interactive Elements */}
      <InteractiveTooltip 
        activeZoneId={hoveredZoneId} 
        zonesData={zones} 
        mousePos={mousePos} 
      />

      <TwinSidePanel 
        activeZoneId={activeZoneId}
        zonesData={zones}
        onClose={() => setActiveZoneId(null)}
      />

    </div>
  );
}
