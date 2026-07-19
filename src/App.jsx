import './styles/design-system.css'
import './styles/animations.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'

// Lazy load all pages for code-splitting
const Landing = lazy(() => import('./pages/Landing/Landing'))
const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'))
const HomeDashboard = lazy(() => import('./pages/Dashboard/HomeDashboard'))
const DigitalTwin = lazy(() => import('./pages/DigitalTwin/DigitalTwin'))
const NavigationAI = lazy(() => import('./pages/NavigationAI/NavigationAI'))
const CrowdIntelligence = lazy(() => import('./pages/CrowdIntelligence/CrowdIntelligence'))
const EmergencyAI = lazy(() => import('./pages/EmergencyAI/EmergencyAI'))
const VolunteerAI = lazy(() => import('./pages/VolunteerAI/VolunteerAI'))
const AccessibilityAI = lazy(() => import('./pages/AccessibilityAI/AccessibilityAI'))
const FoodIntelligence = lazy(() => import('./pages/FoodIntelligence/FoodIntelligence'))
const TransportAI = lazy(() => import('./pages/TransportAI/TransportAI'))
const SustainabilityAI = lazy(() => import('./pages/SustainabilityAI/SustainabilityAI'))
const FanCompanion = lazy(() => import('./pages/FanCompanion/FanCompanion'))
const Analytics = lazy(() => import('./pages/Analytics/Analytics'))

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-logo">
          <div className="loading-ring"></div>
          <span className="loading-text gradient-text text-display">PulseArena</span>
        </div>
        <p className="loading-subtitle">Initializing AI Systems...</p>
      </div>
      <style>{`
        .loading-screen {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-primary);
          z-index: 9999;
        }
        .loading-content {
          text-align: center;
        }
        .loading-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .loading-ring {
          width: 40px;
          height: 40px;
          border: 3px solid var(--color-border);
          border-top-color: var(--color-accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .loading-text {
          font-size: var(--text-3xl);
          font-weight: var(--weight-bold);
        }
        .loading-subtitle {
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<HomeDashboard />} />
            <Route path="digital-twin" element={<DigitalTwin />} />
            <Route path="navigation" element={<NavigationAI />} />
            <Route path="crowd" element={<CrowdIntelligence />} />
            <Route path="emergency" element={<EmergencyAI />} />
            <Route path="volunteers" element={<VolunteerAI />} />
            <Route path="accessibility" element={<AccessibilityAI />} />
            <Route path="food" element={<FoodIntelligence />} />
            <Route path="transport" element={<TransportAI />} />
            <Route path="sustainability" element={<SustainabilityAI />} />
            <Route path="fan" element={<FanCompanion />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
