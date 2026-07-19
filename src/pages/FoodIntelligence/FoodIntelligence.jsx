import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { Coffee, Clock, ShoppingCart, TrendingDown } from 'lucide-react';
import './FoodIntelligence.css';

export default function FoodIntelligence() {
  const vendors = [
    { id: 1, name: "Burger Stand (North)", waitTime: 4, load: 45, status: 'optimal' },
    { id: 2, name: "Pizza Station (East)", waitTime: 12, load: 85, status: 'warning' },
    { id: 3, name: "Beer Garden (South)", waitTime: 18, load: 95, status: 'critical' },
    { id: 4, name: "Vegan Bites (West)", waitTime: 2, load: 20, status: 'optimal' },
  ];

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Food Intelligence</h1>
          <p className="page-subtitle">Concession load balancing and wait time prediction</p>
        </div>
      </header>

      <div className="food-grid-top">
        <MetricCard title="Avg Wait Time" value="6.5m" trend="down" trendValue="-2m" icon={Clock} color="success" />
        <MetricCard title="Active Vendors" value="24/24" icon={Coffee} color="primary" />
        <MetricCard title="Orders / Min" value="142" trend="up" trendValue="+12" icon={ShoppingCart} color="info" />
        <MetricCard title="Bottlenecks" value="1" icon={TrendingDown} color="warning" />
      </div>

      <div className="food-grid-main">
        <GlassCard className="vendors-card">
          <h3 className="card-title">Live Concession Wait Times</h3>
          <div className="vendors-list">
            {vendors.map(v => (
              <div key={v.id} className="vendor-item">
                <div className="vendor-info">
                  <span className="vendor-name">{v.name}</span>
                  <span className="vendor-wait text-gradient">{v.waitTime} min</span>
                </div>
                <div className="progress-bg">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${v.load}%`, 
                      background: v.status === 'critical' ? 'var(--color-danger)' : v.status === 'warning' ? 'var(--color-warning)' : 'var(--color-success)' 
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="inventory-card">
          <h3 className="card-title">AI Inventory Predictions</h3>
          <div className="inventory-list">
            <div className="inventory-alert warning">
              <strong>Beer Garden (South)</strong> is predicted to run out of cups in 15 minutes. 
              <br/><button className="btn-small mt-2">Dispatch Runner</button>
            </div>
            <div className="inventory-alert info">
              <strong>Halftime Approaching:</strong> Suggesting dynamic pricing (-10%) on pre-made hotdogs to clear inventory at North Stand.
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
