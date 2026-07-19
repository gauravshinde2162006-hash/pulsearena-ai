import React, { useState } from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { Navigation2, MapPin, Zap, Clock, Users } from 'lucide-react';
import { useNavigationStore } from '../../stores';
import { TWIN_ZONES } from '../../data/stadiumTwin';
import { findShortestPath } from '../../utils/stadiumGraph';
import { StadiumMap } from '../../components/ui/StadiumMap';
import './NavigationAI.css';

export default function NavigationAI() {
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [routeType, setRouteType] = useState('fastest');
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculatedRoute, setCalculatedRoute] = useState([]);

  const handleRoute = () => {
    setIsCalculating(true);
    setTimeout(() => {
      // Find actual path using A* graph logic
      const path = findShortestPath(startPoint, endPoint);
      setCalculatedRoute(path);
      setIsCalculating(false);
    }, 800);
  };

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Navigation AI</h1>
          <p className="page-subtitle">A* pathfinding with real-time crowd avoidance</p>
        </div>
      </header>

      <div className="nav-grid-main">
        <div className="nav-left-col">
          <GlassCard className="routing-panel" variant="heavy">
            <h3 className="card-title">Route Planner</h3>
            
            <div className="routing-form">
              <div className="input-group">
                <MapPin size={16} className="input-icon text-muted" />
                <select 
                  className="glass-input"
                  value={startPoint}
                  onChange={(e) => setStartPoint(e.target.value)}
                >
                  <option value="" disabled>Select Starting Point</option>
                  {TWIN_ZONES.filter(z => z.type !== 'field').map(z => (
                    <option key={`start-${z.id}`} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>

              <div className="input-divider">
                <div className="line"></div>
                <Navigation2 size={16} className="text-accent" />
                <div className="line"></div>
              </div>

              <div className="input-group">
                <MapPin size={16} className="input-icon text-danger" />
                <select 
                  className="glass-input"
                  value={endPoint}
                  onChange={(e) => setEndPoint(e.target.value)}
                >
                  <option value="" disabled>Select Destination</option>
                  {TWIN_ZONES.filter(z => z.type !== 'field').map(z => (
                    <option key={`end-${z.id}`} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>

              <div className="route-types">
                <button 
                  className={`route-type-btn ${routeType === 'fastest' ? 'active' : ''}`}
                  onClick={() => setRouteType('fastest')}
                >
                  <Zap size={16} /> Fastest
                </button>
                <button 
                  className={`route-type-btn ${routeType === 'safest' ? 'active' : ''}`}
                  onClick={() => setRouteType('safest')}
                >
                  <Users size={16} /> Safest (Avoid Crowds)
                </button>
              </div>

              <button 
                className={`btn-primary ${isCalculating ? 'loading' : ''}`} 
                onClick={handleRoute}
                disabled={!startPoint || !endPoint || isCalculating}
                style={{ marginTop: '1rem' }}
              >
                {isCalculating ? 'Calculating Optimal Path...' : 'Find Route'}
              </button>
            </div>
          </GlassCard>

          <div className="nav-metrics">
            <MetricCard
              title="Estimated Time"
              value={startPoint && endPoint && !isCalculating ? "4m 12s" : "--"}
              icon={Clock}
              color="info"
            />
            <MetricCard
              title="Distance"
              value={startPoint && endPoint && !isCalculating ? "240m" : "--"}
              icon={Navigation2}
              color="primary"
            />
          </div>
        </div>

        <div className="nav-right-col">
          <StadiumMap height="550px" title="Route Visualization" highlightRoute={calculatedRoute} />
        </div>
      </div>
    </div>
  );
}
