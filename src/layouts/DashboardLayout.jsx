import { useState, useCallback } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Map, Navigation, Users, ShieldAlert,
  HandHelping, Accessibility, UtensilsCrossed, Bus, Leaf,
  Heart, BarChart3, ChevronLeft, ChevronRight, Zap,
  Play, Pause, SkipForward, RotateCcw, Search, Bell,
  Activity, Gauge
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSimulationStore } from '../stores/index.js';
import { getSimulationEngine } from '../simulation/SimulationEngine.js';
import { useSimulationEngine } from '../engine/useSimulationEngine.js';
import './DashboardLayout.css';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Command Center', icon: LayoutDashboard, end: true },
  { path: '/dashboard/digital-twin', label: 'Digital Twin', icon: Map },
  { path: '/dashboard/navigation', label: 'Navigation AI', icon: Navigation },
  { path: '/dashboard/crowd', label: 'Crowd Intelligence', icon: Users },
  { path: '/dashboard/emergency', label: 'Emergency AI', icon: ShieldAlert },
  { path: '/dashboard/volunteers', label: 'Volunteer AI', icon: HandHelping },
  { path: '/dashboard/accessibility', label: 'Accessibility', icon: Accessibility },
  { path: '/dashboard/food', label: 'Food Intelligence', icon: UtensilsCrossed },
  { path: '/dashboard/transport', label: 'Transport AI', icon: Bus },
  { path: '/dashboard/sustainability', label: 'Sustainability', icon: Leaf },
  { path: '/dashboard/fan', label: 'Fan Companion', icon: Heart },
  { path: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
];

const SPEED_OPTIONS = [1, 2, 5, 10];

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  // Global AI OS Simulation Engine Hook
  useSimulationEngine();

  const isRunning = useSimulationStore(s => s.isRunning);
  const speed = useSimulationStore(s => s.speed);
  const matchTime = useSimulationStore(s => s.matchTime);
  const matchPhase = useSimulationStore(s => s.matchPhase);
  const currentScenario = useSimulationStore(s => s.currentScenario);
  const timelineIndex = useSimulationStore(s => s.timelineIndex);

  const setRunning = useSimulationStore(s => s.setRunning);
  const setSpeed = useSimulationStore(s => s.setSpeed);
  const resetSimulation = useSimulationStore(s => s.reset);

  const handlePlayPause = useCallback(() => {
    setRunning(!isRunning);
  }, [isRunning, setRunning]);

  const handleSpeedChange = useCallback(() => {
    const currentIdx = SPEED_OPTIONS.indexOf(speed);
    const nextIdx = (currentIdx + 1) % SPEED_OPTIONS.length;
    setSpeed(SPEED_OPTIONS[nextIdx]);
  }, [speed, setSpeed]);

  const handleReset = useCallback(() => {
    resetSimulation();
  }, [resetSimulation]);

  const handleScenario = useCallback((scenario) => {
    getSimulationEngine().triggerScenario(scenario);
  }, []);

  return (
    <div className={`dashboard-layout ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Premium VisionOS Ambient Background Orbs */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <motion.div 
          animate={{ x: [0, 100, -100, 0], y: [0, -100, 100, 0] }} 
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', top: '10%', left: '20%', width: '40vw', height: '40vw', background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)', filter: 'blur(60px)', borderRadius: '50%' }}
        />
        <motion.div 
          animate={{ x: [0, -150, 50, 0], y: [0, 100, -150, 0] }} 
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', bottom: '10%', right: '10%', width: '35vw', height: '35vw', background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)', filter: 'blur(60px)', borderRadius: '50%' }}
        />
        <motion.div 
          animate={{ x: [0, 50, -50, 0], y: [0, 50, -50, 0] }} 
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)', width: '30vw', height: '30vw', background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)', filter: 'blur(50px)', borderRadius: '50%' }}
        />
      </div>

      {/* Sidebar */}
      <aside className="sidebar glass-heavy">
        <div className="sidebar-header">
          {!collapsed && (
            <div className="sidebar-logo">
              <div className="logo-icon">
                <Activity size={20} />
              </div>
              <span className="logo-text gradient-text text-display">PulseArena</span>
            </div>
          )}
          <button
            className="btn-icon collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={20} className="nav-icon" />
              {!collapsed && <span className="nav-label">{item.label}</span>}
              {!collapsed && (
                <div className="nav-active-indicator" />
              )}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="sidebar-footer">
            <div className="simulation-badge">
              <Gauge size={14} />
              <span>Simulation {isRunning ? 'Active' : 'Paused'}</span>
            </div>
          </div>
        )}
      </aside>

      {/* Main area */}
      <div className="dashboard-main">
        {/* Top bar - FIFA Match Operations Header */}
        <header className="topbar glass-heavy" style={{ padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '72px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          
          {/* Left: Branding & Location */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8', fontWeight: 600 }}>FIFA World Cup 2026™</span>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Map size={14} color="#3b82f6" /> MetLife Stadium
            </span>
          </div>

          {/* Center: Scoreboard & Operations */}
          <div role="region" aria-label="Match Scoreboard" style={{ display: 'flex', alignItems: 'center', gap: '32px', background: 'rgba(0,0,0,0.3)', padding: '6px 24px', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.5)' }}>
            
            {/* Team 1 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px', fontWeight: 800 }}>USA</span>
              <div aria-hidden="true" style={{ width: '24px', height: '16px', background: '#0a3161', position: 'relative', overflow: 'hidden', borderRadius: '2px' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'repeating-linear-gradient(180deg, #b31942, #b31942 2px, white 2px, white 4px)', opacity: 0.8 }} />
              </div>
            </div>

            {/* VS / Score */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px' }}>
              {timelineIndex >= 1 ? (
                <span style={{ fontSize: '24px', fontWeight: 900, fontFamily: 'monospace', letterSpacing: '2px', color: '#fff', textShadow: '0 0 10px rgba(59,130,246,0.5)' }}>1 - 0</span>
              ) : (
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#64748b' }}>VS</span>
              )}
              <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 700, letterSpacing: '1px' }}>{matchPhase.toUpperCase()}</span>
            </div>

            {/* Team 2 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div aria-hidden="true" style={{ width: '24px', height: '16px', background: '#006847', position: 'relative', borderRadius: '2px' }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: '8px', right: '8px', background: '#fff' }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: '16px', right: 0, background: '#ce1126' }} />
              </div>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#94a3b8' }}>MEX</span>
            </div>

            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

            {/* Match Timer */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} aria-label="Simulation Time">
              <span style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'monospace', color: isRunning ? '#fff' : '#64748b', transition: 'color 0.3s' }} aria-live="polite">{matchTime || '00:00'}</span>
              
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="btn-icon" onClick={handlePlayPause} style={{ padding: '4px' }} aria-label={isRunning ? 'Pause Simulation' : 'Play Simulation'}>
                  {isRunning ? <Pause size={14} color="#f8fafc" aria-hidden="true" /> : <Play size={14} color="#10b981" aria-hidden="true" />}
                </button>
                <button className="btn-icon" onClick={handleSpeedChange} style={{ padding: '4px', display: 'flex', alignItems: 'center' }} aria-label={`Change Speed, Current: ${speed}x`}>
                  <SkipForward size={14} color="#94a3b8" aria-hidden="true" />
                  <span style={{ fontSize: '10px', fontWeight: 600, marginLeft: '2px' }}>{speed}x</span>
                </button>
              </div>
            </div>

          </div>

          {/* Right: Operations & Live */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <select 
              onChange={(e) => {
                if(e.target.value) handleScenario(e.target.value);
                e.target.value = '';
              }}
              aria-label="Trigger Simulation Scenario"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#f8fafc',
                border: '1px solid rgba(255,255,255,0.2)',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="" style={{color: '#000'}}>Trigger Emergency...</option>
              <option value="fire" style={{color: '#000'}}>🔥 Fire</option>
              <option value="medical" style={{color: '#000'}}>🏥 Medical</option>
              <option value="power-failure" style={{color: '#000'}}>⚡ Power Failure</option>
              <option value="crowd-panic" style={{color: '#000'}}>🚨 Crowd Panic</option>
            </select>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '4px 12px', borderRadius: '20px' }}>
              <Activity size={12} color="#10b981" />
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#10b981', letterSpacing: '0.5px' }}>AI ACTIVE</span>
            </div>
            
            <div className="live-indicator" role="status" aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,0.15)', padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(239,68,68,0.3)' }}>
              <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ width: '6px', height: '6px', background: '#ef4444', borderRadius: '50%', boxShadow: '0 0 8px #ef4444' }} aria-hidden="true" />
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#ef4444', letterSpacing: '1px' }}>LIVE</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
