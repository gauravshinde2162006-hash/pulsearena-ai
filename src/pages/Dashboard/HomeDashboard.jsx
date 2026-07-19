import React from 'react';
import { MetricCard } from '../../components/ui/MetricCard';
import { StadiumMap } from '../../components/ui/StadiumMap';
import { DecisionPanel } from '../../components/ui/DecisionPanel';
import { EventTimeline } from '../../components/ui/EventTimeline';
import { ReasoningPipeline } from '../../components/ui/ReasoningPipeline';
import { Users, AlertTriangle, ShieldAlert, Zap } from 'lucide-react';
import { useCrowdStore, useEmergencyStore, useSimulationStore } from '../../stores';
import './Dashboard.css';

export default function HomeDashboard() {
  const rawOverallDensity = useCrowdStore(s => s.overallDensity);
  const rawActiveEmergencies = useEmergencyStore(s => s.activeEmergencies);
  const matchPhase = useSimulationStore(s => s.matchPhase);

  const overallDensity = Number.isFinite(rawOverallDensity) ? rawOverallDensity : 0;
  const activeEmergencies = Array.isArray(rawActiveEmergencies) ? rawActiveEmergencies : [];

  return (
    <div className="page-container fade-in" style={{ padding: 0, position: 'relative', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      
      {/* Absolute Full Bleed Hero Stadium Map */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1 }}>
        <StadiumMap height="100%" title="" showLegend={false} />
      </div>

      {/* Floating Left Panel (30% width) */}
      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '400px', display: 'flex', flexDirection: 'column', gap: '20px', padding: '32px 24px', zIndex: 10, background: 'linear-gradient(to right, rgba(2,6,23,0.95) 0%, rgba(2,6,23,0.8) 60%, transparent 100%)', pointerEvents: 'none' }}>
        
        <header style={{ marginBottom: '20px', pointerEvents: 'auto' }}>
          <h1 className="page-title text-display" style={{ fontSize: '2rem' }}>Command Center</h1>
          <p className="page-subtitle" style={{ color: '#94a3b8' }}>Live Overview of MetLife Stadium</p>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', pointerEvents: 'auto' }}>
          <MetricCard
            title="Overall Crowd Density"
            numericValue={overallDensity * 100}
            formatter={v => `${v.toFixed(1)}%`}
            trend="up"
            trendValue="+2.4%"
            icon={Users}
            color={overallDensity > 0.8 ? 'danger' : overallDensity > 0.6 ? 'warning' : 'success'}
            className="glass-card"
          />
          
          <MetricCard
            title="Active Alerts"
            numericValue={activeEmergencies.length}
            trend={activeEmergencies.length > 0 ? "up" : "none"}
            trendValue={activeEmergencies.length > 0 ? "+1 new" : "Stable"}
            icon={AlertTriangle}
            color={activeEmergencies.length > 0 ? 'danger' : 'success'}
            className="glass-card"
          />

          <MetricCard
            title="Security Status"
            value="NOMINAL"
            icon={ShieldAlert}
            color="success"
            className="glass-card"
          />

          <MetricCard
            title="Match Phase"
            value={(matchPhase || 'pre-match').replace('-', ' ')}
            icon={Zap}
            color="primary"
            className="capitalize glass-card"
          />
        </div>
      </div>

      {/* Premium AI OS Additions */}
      <DecisionPanel />
      <EventTimeline />
      <ReasoningPipeline />

    </div>
  );
}
