import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { X, Video, ShieldAlert, Activity, UserPlus, Coffee } from 'lucide-react';

export function TwinSidePanel({ activeZoneId, zonesData, onClose }) {
  if (!activeZoneId || !zonesData[activeZoneId]) return null;
  const data = zonesData[activeZoneId];

  // Dummy historical data for chart
  const historyData = Array.from({ length: 20 }).map((_, i) => ({
    time: `10:${i.toString().padStart(2, '0')}`,
    density: Math.max(0, Math.min(100, (data.density * 100) + (Math.random() * 10 - 5)))
  }));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '380px',
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(20px)',
          borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
          overflowY: 'auto'
        }}
      >
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: 'white' }}>{data.name}</h2>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Zone Details & Intelligence</div>
          </div>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Historical Graph */}
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} /> Crowd History (Last 20m)
            </h4>
            <div style={{ height: '140px', width: '100%', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '8px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <Line type="monotone" dataKey="density" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Recommended Actions */}
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#cbd5e1' }}>AI Recommendations</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.density > 0.8 ? (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', fontSize: '13px', color: 'white' }}>
                  <strong>Action Required:</strong> Redirect traffic to {data.nearestGate} immediately to ease congestion.
                </div>
              ) : (
                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', padding: '12px', borderRadius: '8px', fontSize: '13px', color: 'white' }}>
                  <strong>Optimal:</strong> Flow is normal. Maintain current signage.
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#94a3b8', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}><ShieldAlert size={14}/> Security Near</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginTop: '4px' }}>{data.securityNearby} Officers</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#94a3b8', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}><UserPlus size={14}/> Medical Near</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginTop: '4px' }}>{data.medicalNearby} Units</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#94a3b8', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}><Coffee size={14}/> Food Queue</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginTop: '4px' }}>{data.foodQueue} Pax</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px' }}>
              <div style={{ color: '#94a3b8', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}><Activity size={14}/> WC Queue</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginTop: '4px' }}>{data.wcQueue} Pax</div>
            </div>
          </div>

          {/* Live CCTV Feed Mockup */}
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Video size={16} /> Live CCTV Feed
            </h4>
            <div style={{ height: '180px', width: '100%', background: '#000', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '10px', left: '10px', color: 'red', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', background: 'red', borderRadius: '50%' }}></span> LIVE CAM 04
              </div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontSize: '12px' }}>
                Signal Processing...
              </div>
            </div>
          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}
