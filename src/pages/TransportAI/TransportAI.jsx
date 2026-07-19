import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { Bus, Car, Train, ArrowRightCircle } from 'lucide-react';
import './TransportAI.css';

export default function TransportAI() {
  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Transport AI</h1>
          <p className="page-subtitle">Smart parking and transit integration</p>
        </div>
      </header>

      <div className="transport-grid-top">
        <MetricCard title="Parking Available" value="1,240" trend="down" trendValue="Filling Fast" icon={Car} color="warning" />
        <MetricCard title="Shuttle ETA" value="4m" icon={Bus} color="success" />
        <MetricCard title="Transit Load" value="Normal" icon={Train} color="primary" />
      </div>

      <div className="transport-grid-main">
        <GlassCard className="parking-card">
          <h3 className="card-title">Lot Utilization</h3>
          <div className="lot-grid">
            <div className="lot-box critical">
              <span className="lot-name">Lot A (VIP)</span>
              <span className="lot-util">98% Full</span>
            </div>
            <div className="lot-box warning">
              <span className="lot-name">Lot B</span>
              <span className="lot-util">85% Full</span>
            </div>
            <div className="lot-box optimal">
              <span className="lot-name">Lot C</span>
              <span className="lot-util">40% Full</span>
            </div>
            <div className="lot-box optimal">
              <span className="lot-name">Lot D</span>
              <span className="lot-util">12% Full</span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="transit-card">
          <h3 className="card-title">Transit AI Dispatch</h3>
          <ul className="transit-feed">
            <li>
              <ArrowRightCircle size={16} className="text-info" />
              <span>Redirecting incoming cars to Lot C to prevent bottleneck at Main Gate.</span>
            </li>
            <li>
              <ArrowRightCircle size={16} className="text-success" />
              <span>Requested 3 additional shuttles from transit authority (ETA 10m).</span>
            </li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}
