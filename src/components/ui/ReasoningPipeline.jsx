import React from 'react';
import { useSimulationStore } from '../../stores';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Bot, CheckCircle, Loader, Activity } from 'lucide-react';

export const ReasoningPipeline = React.memo(function ReasoningPipeline() {
  const reasoningChain = useSimulationStore(s => s.reasoningChain);

  if (!reasoningChain || reasoningChain.length === 0) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: '24px',
      left: '424px',
      right: '424px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px',
      background: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      borderRadius: '16px',
      overflowX: 'auto',
      zIndex: 20,
      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
      scrollbarWidth: 'none'
    }}
    role="log"
    aria-live="polite"
    aria-label="AI Reasoning Pipeline"
    >
      <AnimatePresence>
        {reasoningChain.map((step, index) => (
          <React.Fragment key={step.id || index}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              style={{
                minWidth: '240px',
                padding: '12px',
                borderRadius: '12px',
                background: step.status === 'Processing' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.1)',
                border: `1px solid ${step.status === 'Processing' ? '#3b82f6' : '#10b981'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                flexShrink: 0,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Animated background glow for processing state */}
              {step.status === 'Processing' && (
                <motion.div 
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, transparent 70%)',
                    pointerEvents: 'none'
                  }}
                />
              )}
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 1 }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px', letterSpacing: '0.5px' }}>
                  <Bot size={14} color={step.status === 'Processing' ? '#3b82f6' : '#94a3b8'} /> 
                  {step.agentName}
                </span>
                {step.status === 'Processing' ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}>
                    <Activity size={14} color="#3b82f6" />
                  </motion.div>
                ) : (
                  <CheckCircle size={14} color="#10b981" />
                )}
              </div>
              
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', zIndex: 1 }}>
                {step.task || 'Analyzing'}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px', zIndex: 1 }}>
                <div>
                  <div style={{ fontSize: '9px', color: '#94a3b8', letterSpacing: '0.5px' }}>CONFIDENCE</div>
                  <div style={{ fontSize: '13px', color: step.status === 'Processing' ? '#94a3b8' : '#10b981', fontWeight: 600 }}>
                    {step.status === 'Processing' ? '--' : `${step.confidence || 0}%`}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', color: '#94a3b8', letterSpacing: '0.5px' }}>EXECUTION TIME</div>
                  <div style={{ fontSize: '13px', color: '#f8fafc', fontWeight: 600 }}>
                    {step.status === 'Processing' ? <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }}>calculating...</motion.span> : step.executionTime || '0ms'}
                  </div>
                </div>
              </div>
              
              <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', zIndex: 1 }}>
                <span style={{color: '#94a3b8', fontWeight: 600, fontSize: '10px', letterSpacing: '0.5px', marginRight: '4px'}}>LATEST DECISION:</span> 
                {step.status === 'Processing' ? (
                   <span style={{ fontStyle: 'italic', color: '#64748b' }}>pending analysis...</span>
                ) : (
                   step.decision || 'No decision output'
                )}
              </div>
            </motion.div>
            
            {index < reasoningChain.length - 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} style={{ display: 'flex', alignItems: 'center', color: '#475569', flexShrink: 0 }}>
                <ArrowRight size={24} />
              </motion.div>
            )}
          </React.Fragment>
        ))}
      </AnimatePresence>
    </div>
  );
});
