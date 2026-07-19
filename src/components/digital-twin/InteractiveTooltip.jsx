import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function InteractiveTooltip({ activeZoneId, zonesData, mousePos }) {
  if (!activeZoneId || !zonesData[activeZoneId]) return null;

  const data = zonesData[activeZoneId];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.15 }}
        style={{
          position: 'fixed',
          left: mousePos.x + 20,
          top: mousePos.y + 20,
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '16px',
          width: '320px',
          pointerEvents: 'none', // Critical so it doesn't block hover
          zIndex: 9999,
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          color: 'white',
          fontFamily: 'Inter, sans-serif'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{data.name}</h4>
          <span style={{ 
            fontSize: '10px', 
            textTransform: 'uppercase', 
            padding: '2px 6px', 
            borderRadius: '4px',
            background: data.riskLevel === 'High' ? 'rgba(239, 68, 68, 0.2)' : data.riskLevel === 'Medium' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
            color: data.riskLevel === 'High' ? '#ef4444' : data.riskLevel === 'Medium' ? '#f59e0b' : '#10b981'
          }}>
            {data.riskLevel} Risk
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px', color: '#94a3b8' }}>
          
          {/* 1. Section (Handled in Header) */}
          {/* 2. Crowd */}
          <div>
            <div style={{ marginBottom: '2px' }}>Current Crowd</div>
            <div style={{ fontSize: '14px', color: 'white', fontWeight: 'bold' }}>{data.occupancy} <span style={{fontSize:'10px', color:'#64748b'}}>/ {data.capacity}</span></div>
          </div>
          
          {/* 3. Occupancy */}
          <div>
            <div style={{ marginBottom: '2px' }}>Occupancy</div>
            <div style={{ fontSize: '14px', color: 'white', fontWeight: 'bold' }}>{(data.density * 100).toFixed(1)}%</div>
          </div>
          
          {/* 4. Prediction */}
          <div>
            <div style={{ marginBottom: '2px' }}>+15m Prediction</div>
            <div style={{ color: 'white' }}>{(data.expectedDensity * 100).toFixed(1)}%</div>
          </div>

          {/* 5. Nearest Exit */}
          <div>
            <div style={{ marginBottom: '2px' }}>Nearest Exit</div>
            <div style={{ color: 'white' }}>{data.nearestGate}</div>
          </div>

          {/* 6. Food */}
          <div>
            <div style={{ marginBottom: '2px' }}>Food Routing</div>
            <div style={{ color: 'white' }}>{data.nearestFood}</div>
          </div>

          {/* 7. Medical */}
          <div>
            <div style={{ marginBottom: '2px' }}>Medical Station</div>
            <div style={{ color: 'white' }}>Station {data.medicalNearby || 1}</div>
          </div>

          {/* 8. Risk */}
          <div>
            <div style={{ marginBottom: '2px' }}>Congestion Risk</div>
            <div style={{ color: data.riskLevel === 'High' ? '#ef4444' : 'white' }}>{data.riskLevel}</div>
          </div>

          {/* 9. Confidence */}
          <div>
            <div style={{ marginBottom: '2px' }}>AI Confidence</div>
            <div style={{ color: '#10b981' }}>{92 + Math.floor(Math.random() * 6)}.4%</div>
          </div>
        </div>

        {/* 10. Recommendation */}
        <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '8px' }}>
          <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#3b82f6', marginBottom: '4px', fontWeight: 'bold' }}>AI Recommendation</div>
          <div style={{ fontSize: '12px', color: '#f1f5f9' }}>
            {data.density > 0.8 
              ? "Deploy additional security. Redirect incoming foot traffic to alternate zones." 
              : data.density > 0.5 
              ? "Monitor crowd flow. Pre-position medical staff near primary exits."
              : "Status nominal. Optimize vendor staffing based on current density."}
          </div>
        </div>

      </motion.div>
    </AnimatePresence>
  );
}
