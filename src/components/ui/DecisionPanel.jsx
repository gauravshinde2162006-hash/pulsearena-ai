import React from 'react';
import { useSimulationStore } from '../../stores';
import { BrainCircuit, Activity, AlertTriangle, ShieldCheck, Target, Zap, FileText, Search, Database, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const DecisionPanel = React.memo(function DecisionPanel() {
  const decision = useSimulationStore(s => s.decisionData);
  const responsibleStatus = useSimulationStore(s => s.agentsStatus[s.decisionData?.responsibleAgent] || 'Idle');

  // Determine color based on risk
  const getRiskColor = (risk) => {
    switch(risk?.toLowerCase()) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      case 'extreme': return '#b91c1c';
      default: return '#3b82f6';
    }
  };

  const riskColor = getRiskColor(decision?.risk);
  const isAnalyzing = responsibleStatus.includes('Analyzing') || responsibleStatus.includes('Processing');

  if (!decision || Object.keys(decision).length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-heavy"
        role="region"
        aria-label="AI Decision Engine"
        style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          width: '500px',
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.05)',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
        }}
      >
        <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px' }}>
          <CheckCircle size={24} color="#10b981" />
        </div>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>All Systems Nominal</h3>
          <p style={{ fontSize: '13px', color: '#94a3b8' }}>No active decisions or alerts required.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="glass-heavy"
      role="region"
      aria-label="AI Decision Engine"
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        padding: '24px', 
        gap: '20px', 
        background: 'rgba(15, 23, 42, 0.75)', 
        backdropFilter: 'blur(24px)', 
        border: '1px solid rgba(59, 130, 246, 0.2)',
        borderRadius: '16px',
        color: 'white',
        width: '400px',
        position: 'absolute',
        right: '24px',
        top: '100px',
        zIndex: 10,
        boxShadow: 'var(--shadow-card)'
    }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BrainCircuit color="#3b82f6" size={24} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>AI Decision Engine</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isAnalyzing && <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}><Activity size={16} color="#3b82f6" /></motion.div>}
          <span style={{ fontSize: '12px', fontWeight: 600, color: isAnalyzing ? '#3b82f6' : '#94a3b8' }}>
            {decision.responsibleAgent}: {responsibleStatus}
          </span>
        </div>
      </div>

      {/* Main Recommendation */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={decision.recommendation}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          style={{ 
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(30, 64, 175, 0.05) 100%)', 
            padding: '16px', 
            borderRadius: '12px', 
            borderLeft: `4px solid ${riskColor}`
          }}
        >
          <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', fontWeight: 600 }}>Generated Recommendation</div>
          <div style={{ fontSize: '16px', fontWeight: 500, lineHeight: 1.5, color: '#f8fafc' }}>
            {isAnalyzing ? (
              <span style={{ display: 'inline-flex', gap: '4px' }}>
                Generating <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>...</motion.span>
              </span>
            ) : (decision.recommendation || 'Awaiting recommendation...')}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>Confidence Score</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={16} color="#10b981" />
            <span style={{ fontSize: '18px', fontWeight: 700 }}>{isAnalyzing ? '--' : `${decision.confidence || 0}%`}</span>
          </div>
        </div>
        
        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>Risk Level</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} color={riskColor} />
            <span style={{ fontSize: '16px', fontWeight: 700, color: riskColor }}>{isAnalyzing ? '--' : (decision.risk || 'Unknown')}</span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>ETA / Timeframe</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} color="#3b82f6" />
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{isAnalyzing ? '--' : (decision.eta || 'N/A')}</span>
          </div>
        </div>
        
        <div>
           {/* Empty grid cell to keep alignment */}
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '4px 0' }}></div>

      {/* Details & Reasoning */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '300px', paddingRight: '8px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.2) transparent' }}>
        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FileText size={14} /> Situation Summary
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{isAnalyzing ? 'Analyzing situation...' : (decision.situationSummary || 'No summary available.')}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Search size={14} /> Root Cause Analysis
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{isAnalyzing ? 'Determining root cause...' : (decision.rootCause || 'Undetermined.')}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Database size={14} /> Data Used
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1', fontFamily: 'monospace' }}>{isAnalyzing ? 'Aggregating data...' : (decision.dataUsed || 'None specified.')}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} /> AI Reasoning
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{isAnalyzing ? 'Evaluating variables...' : (decision.reason || 'Logic chain currently processing.')}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={14} /> Business Impact
          </div>
          <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{isAnalyzing ? 'Projecting impact...' : (decision.businessImpact || 'None')}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle size={14} color="#10b981" /> Expected Outcome
          </div>
          <div style={{ fontSize: '13px', color: '#10b981', fontWeight: 500 }}>{isAnalyzing ? 'Projecting outcome...' : (decision.expectedOutcome || 'Stabilization')}</div>
        </div>
      </div>

    </motion.div>
  );
});
