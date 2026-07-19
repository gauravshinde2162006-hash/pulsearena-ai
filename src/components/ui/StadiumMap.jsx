import React, { useEffect, useState } from 'react';
import { DigitalTwinCanvas } from '../digital-twin/DigitalTwinCanvas';
import { InteractiveTooltip } from '../digital-twin/InteractiveTooltip';
import { useTwinStore } from '../../stores/twinStore';

export function StadiumMap({
  title = "Stadium Overview",
  height = "400px",
  mode = "density", // Not heavily used now since TwinStore manages layers
  showLegend = true,
  className = "",
  highlightRoute = []
}) {
  const { updateTwinData, zones } = useTwinStore();
  const [hoveredZoneId, setHoveredZoneId] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Standalone loop so StadiumMap works even when DigitalTwin page is not open
  useEffect(() => {
    let lastTime = performance.now();
    let frameId;
    let tickCount = 0;

    const loop = (time) => {
      const dt = time - lastTime;
      lastTime = time;
      
      tickCount++;
      if (tickCount >= 120) {
        updateTwinData(time);
        tickCount = 0;
      }
      frameId = requestAnimationFrame(loop);
    };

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

  return (
    <div className={`stadium-map-card ${className}`} style={{ background: 'transparent', height: '100%', width: '100%', overflow: 'hidden' }}>
      {title && (
        <div className="stadium-map-header" style={{ padding: '16px', position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
          <h3 className="stadium-map-title" style={{ margin: 0, color: 'white', fontSize: '16px', fontWeight: 'bold' }}>{title}</h3>
        </div>
      )}
      <div className="stadium-map-container" style={{ height, position: 'relative' }}>
        <DigitalTwinCanvas 
          width={800} 
          height={600} 
          onHoverSection={handleHover} 
          highlightRoute={highlightRoute}
        />
        <InteractiveTooltip 
          activeZoneId={hoveredZoneId} 
          zonesData={zones} 
          mousePos={mousePos} 
        />
      </div>
    </div>
  );
}
