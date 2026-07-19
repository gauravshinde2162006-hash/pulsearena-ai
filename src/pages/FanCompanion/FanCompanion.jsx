import React from 'react';
import { Smartphone, Bell, Compass, Heart } from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';

export default function FanCompanion() {
  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Fan Companion App</h1>
          <p className="page-subtitle">Personalized mobile experience connected to the AI core</p>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        
        {/* Mockup Phone */}
        <div style={{ 
          width: '320px', 
          height: '650px', 
          background: '#000', 
          borderRadius: '40px', 
          border: '12px solid #333', 
          padding: '20px', 
          position: 'relative',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
        }}>
          {/* Dynamic Island mock */}
          <div style={{ width: '100px', height: '24px', background: '#000', position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}></div>
          
          <div style={{ color: '#fff', marginTop: '30px' }}>
            <h2 style={{ fontSize: '24px', margin: '0 0 20px 0' }}>Hi, Sarah! 👋</h2>
            
            <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', padding: '16px', borderRadius: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Current Match</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>Giants vs Eagles</div>
              <div style={{ fontSize: '14px', marginTop: '8px' }}>Q2 • 10:45 Remaining</div>
            </div>

            <div style={{ background: '#1e293b', padding: '16px', borderRadius: '16px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Compass size={20} color="#60a5fa" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Restroom Suggestion</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Section 114 is crowded. Use Section 118 (2 min walk, no line).</div>
              </div>
            </div>
            
            <div style={{ background: '#1e293b', padding: '16px', borderRadius: '16px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Bell size={20} color="#f59e0b" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Pre-order Food</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Halftime is in 10 minutes. Order your pizza now to beat the rush!</div>
              </div>
            </div>
          </div>
        </div>

        {/* Info panel */}
        <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard>
            <h3 style={{ margin: '0 0 10px 0' }}><Smartphone size={18} style={{ marginRight: '8px' }}/> Mobile Connectivity</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              The Fan Companion app subscribes to the <strong>PulseArena EventBus</strong> over WebSockets. 
              The DecisionEngine pushes targeted, context-aware notifications to users based on their GPS location and the current stadium state.
            </p>
          </GlassCard>

          <GlassCard>
            <h3 style={{ margin: '0 0 10px 0' }}><Heart size={18} style={{ marginRight: '8px' }}/> Personalization AI</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              If a fan indicates they have mobility constraints, the routing engine automatically updates to prioritize accessible paths (ADA compliance) seamlessly.
            </p>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
