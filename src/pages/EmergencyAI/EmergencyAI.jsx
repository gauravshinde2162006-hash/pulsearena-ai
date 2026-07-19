import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { ShieldAlert, AlertTriangle, Activity, Route } from 'lucide-react';
import { useEmergencyStore, useCrowdStore } from '../../stores';
import { StadiumMap } from '../../components/ui/StadiumMap';
import './EmergencyAI.css';

export default function EmergencyAI() {
  const { activeEmergencies, alertCounts, blockedEdges } = useEmergencyStore();
  const overallDensity = useCrowdStore(s => s.overallDensity);
  
  const isEmergency = activeEmergencies.length > 0;

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Emergency AI</h1>
          <p className="page-subtitle">Dynamic incident response and evacuation routing</p>
        </div>
        {isEmergency && (
          <div className="emergency-banner flash">
            <ShieldAlert size={24} />
            <span>ACTIVE EMERGENCY PROTOCOL</span>
          </div>
        )}
      </header>

      <div className="emergency-grid-top">
        <MetricCard
          title="Security Status"
          value={isEmergency ? "CRITICAL" : "SECURE"}
          icon={ShieldAlert}
          color={isEmergency ? 'danger' : 'success'}
        />
        
        <MetricCard
          title="Active Incidents"
          value={activeEmergencies.length}
          icon={AlertTriangle}
          color={activeEmergencies.length > 0 ? 'danger' : 'success'}
        />

        <MetricCard
          title="Risk Level"
          value={isEmergency ? "HIGH" : overallDensity > 0.8 ? "MEDIUM" : "LOW"}
          icon={Activity}
          color={isEmergency ? 'danger' : overallDensity > 0.8 ? 'warning' : 'success'}
        />
        
        <MetricCard
          title="Blocked Routes"
          value={blockedEdges.length}
          icon={Route}
          color={blockedEdges.length > 0 ? 'warning' : 'primary'}
        />
      </div>

      <div className="emergency-grid-main">
        <div className="emergency-left-col">
          <StadiumMap 
            height="500px" 
            title="Live Incident Map" 
            mode={isEmergency ? 'evacuation' : 'density'} 
            className={isEmergency ? 'border-danger' : ''}
          />
        </div>

        <div className="emergency-right-col">
          <GlassCard className="incidents-card" variant="heavy">
            <h3 className="card-title">Live Incident Log</h3>
            
            {activeEmergencies.length === 0 ? (
              <div className="empty-state">
                <ShieldAlert size={48} className="text-muted" style={{opacity: 0.2, marginBottom: '16px'}} />
                <div>No active incidents detected.</div>
              </div>
            ) : (
              <div className="incidents-list">
                {activeEmergencies.map((inc, i) => (
                  <div key={inc.id || i} className={`incident-item severity-${inc.severity}`}>
                    <div className="incident-header">
                      <span className="incident-type">{inc.type.toUpperCase()}</span>
                      <span className="incident-time">Just now</span>
                    </div>
                    <p className="incident-desc">{inc.description}</p>
                    <div className="incident-footer">
                      <span className="incident-zone">📍 {inc.zone}</span>
                      <button className="btn-resolve">Dispatch Team</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {isEmergency && (
            <GlassCard className="evacuation-card" variant="heavy">
              <h3 className="card-title text-danger">Evacuation Directives</h3>
              <div className="directive-item">
                <span className="step-num">1</span>
                <p>Isolating affected zones and overriding digital signage.</p>
              </div>
              <div className="directive-item">
                <span className="step-num">2</span>
                <p>Opening emergency exit gates N, NE, and E.</p>
              </div>
              <div className="directive-item">
                <span className="step-num">3</span>
                <p>Redirecting incoming traffic away from the stadium.</p>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
