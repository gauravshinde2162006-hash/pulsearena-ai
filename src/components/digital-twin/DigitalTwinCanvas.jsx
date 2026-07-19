import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useTwinStore } from '../../stores/twinStore';
import { TWIN_ZONES, GET_ZONE_CENTER } from '../../data/stadiumTwin';

export function DigitalTwinCanvas({
  width = 800,
  height = 600,
  onHoverSection = () => {},
  onClickSection = () => {},
  highlightRoute = [] // Array of zone IDs
}) {
  const svgRef = useRef(null);
  
  const zones = useTwinStore(s => s.zones);
  const isEmergency = useTwinStore(s => s.isEmergencyMode);
  const activeLayers = useTwinStore(s => s.activeLayers);

  // Heatmap Color Scale
  const colorScale = useMemo(() => {
    return d3.scaleLinear()
      .domain([0, 0.4, 0.7, 0.9, 1])
      .range(['transparent', 'rgba(30, 58, 138, 0.4)', 'rgba(126, 34, 206, 0.6)', 'rgba(225, 29, 72, 0.7)', 'rgba(159, 18, 57, 0.8)']);
  }, []);

  // Set up D3 Zoom and SVG Paths
  useEffect(() => {
    if (!svgRef.current) return;
    
    const svg = d3.select(svgRef.current);
    const container = svg.select('.zoom-container');

    // Enable Zoom
    const zoom = d3.zoom()
      .scaleExtent([1, 5])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
        // Sync particle canvas transform if needed later
      });
    
    svg.call(zoom);

    // Bind data for interactive zones (Layer 3: Heatmap Overlay)
    const interactiveZones = TWIN_ZONES.filter(z => z.type !== 'field');
    const paths = container.selectAll('path.zone')
      .data(interactiveZones, d => d.id);

    paths.enter()
      .append('path')
      .attr('class', 'zone')
      .attr('d', d => d.d)
      .attr('stroke', 'rgba(255, 255, 255, 0.1)')
      .attr('stroke-width', 1)
      .style('cursor', 'pointer')
      .style('mix-blend-mode', 'overlay')
      .on('mouseenter', (event, d) => onHoverSection(d.id, event))
      .on('mousemove', (event, d) => onHoverSection(d.id, event))
      .on('mouseleave', () => onHoverSection(null, null))
      .on('click', (event, d) => onClickSection(d.id))
      .merge(paths)
      .transition()
      .duration(500)
      .attr('fill', d => {
        if (!activeLayers.density && !isEmergency) return 'transparent';
        const state = zones[d.id];
        if (isEmergency && d.type === 'exit') return 'rgba(239, 68, 68, 0.6)';
        return state ? colorScale(state.density) : 'transparent';
      })
      .attr('stroke', d => {
        if (isEmergency && d.type === 'exit') return 'rgba(255,255,255,0.8)';
        return 'rgba(255, 255, 255, 0.1)';
      })
      .attr('stroke-width', d => (isEmergency && d.type === 'exit' ? 2 : 1));

  }, [zones, isEmergency, activeLayers, colorScale, onHoverSection, onClickSection]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#020617', overflow: 'hidden' }}>
      
      <svg 
        ref={svgRef}
        viewBox="0 -50 800 700" 
        style={{ position: 'absolute', width: '100%', height: '100%', zIndex: 1, cursor: 'grab' }}
      >
        <g className="zoom-container">
          {/* Layer 1: Ultra Realistic Stadium Image */}
          <image 
            href="/stadium_bg.png" 
            x="0" 
            y="-50" 
            width="800" 
            height="700" 
            preserveAspectRatio="xMidYMid slice" 
          />

          {/* Layer 2: Dark Cinematic Overlay */}
          <rect x="0" y="-50" width="800" height="700" fill="rgba(2, 6, 23, 0.5)" pointerEvents="none" />

          {/* Layer 3: Density Heatmap (Drawn by D3 above in paths) */}

          {/* Layer 4: Navigation Paths */}
          {highlightRoute.length > 1 && (
            <path
              d={`M ${highlightRoute.map(id => {
                const zone = TWIN_ZONES.find(z => z.id === id);
                if (!zone) return '400,300';
                const center = GET_ZONE_CENTER(zone.d);
                return `${center.x},${center.y}`;
              }).join(' L ')}`}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.8))' }}
            />
          )}

          {/* Layer 5-7: Icons & Emergency Markers (Example placement) */}
          {isEmergency && (
            <>
              <circle cx="400" cy="50" r="15" fill="#ef4444" className="pulse-fast" />
              <text x="400" y="55" fill="white" fontSize="12" textAnchor="middle" fontWeight="bold">!</text>
            </>
          )}

        </g>
      </svg>
    </div>
  );
}
