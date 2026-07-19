import React from 'react';
import { useTwinStore } from '../../stores/twinStore';
import { Shield, Eye, Thermometer, UserPlus, Coffee, Zap, Layers, Play, FastForward, Clock } from 'lucide-react';

export function TwinControls() {
  const { predictionMode, setPredictionMode, activeLayers, toggleLayer, isEmergencyMode, setEmergencyMode } = useTwinStore();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Prediction Scrubber */}
      <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={16} /> AI Prediction Timeline
        </h4>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['current', '15m', '30m', '60m'].map(mode => (
            <button
              key={mode}
              onClick={() => setPredictionMode(mode)}
              style={{
                flex: 1,
                padding: '8px',
                background: predictionMode === mode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${predictionMode === mode ? '#3b82f6' : 'rgba(255,255,255,0.1)'}`,
                color: predictionMode === mode ? '#fff' : '#94a3b8',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textTransform: 'capitalize'
              }}
            >
              {mode === 'current' ? 'Live' : `+${mode}`}
            </button>
          ))}
        </div>
      </div>

      {/* Layer Toggles */}
      <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Layers size={16} /> Data Overlays
        </h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {[
            { id: 'density', label: 'Density', icon: Eye },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'medical', label: 'Medical', icon: UserPlus },
            { id: 'food', label: 'Food', icon: Coffee },
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => toggleLayer(layer.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                background: activeLayers[layer.id] ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                color: activeLayers[layer.id] ? '#fff' : '#94a3b8',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <layer.icon size={14} color={activeLayers[layer.id] ? '#3b82f6' : '#64748b'} />
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Emergency Override */}
      <button
        onClick={() => setEmergencyMode(!isEmergencyMode)}
        style={{
          width: '100%',
          padding: '12px',
          background: isEmergencyMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.05)',
          border: `1px solid ${isEmergencyMode ? '#ef4444' : 'rgba(239, 68, 68, 0.2)'}`,
          color: isEmergencyMode ? '#fff' : '#ef4444',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Zap size={16} /> {isEmergencyMode ? 'DISABLE EMERGENCY MODE' : 'TRIGGER EMERGENCY'}
      </button>

    </div>
  );
}
