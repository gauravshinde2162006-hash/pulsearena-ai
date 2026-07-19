import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTwinStore } from '../../stores/twinStore';
import { Activity, ShieldAlert, ArrowRight, Zap } from 'lucide-react';

export function AIInsightsFeed() {
  const zones = useTwinStore(s => s.zones);
  
  // Dynamically generate insights based on the current state
  const generateInsights = () => {
    const insights = [];
    
    // Sort by density to find the highest
    const sortedZones = Object.values(zones).sort((a, b) => b.density - a.density);
    const highest = sortedZones[0];
    
    if (highest) {
      if (highest.density > 0.8) {
        insights.push({
          id: 'ins-1',
          type: 'critical',
          text: `${highest.name} will exceed capacity in 12 minutes.`,
          icon: ShieldAlert,
          color: '#ef4444'
        });
        insights.push({
          id: 'ins-2',
          type: 'action',
          text: `Security deployment recommended near ${highest.name}.`,
          icon: ArrowRight,
          color: '#3b82f6'
        });
      } else if (highest.density > 0.6) {
        insights.push({
          id: 'ins-3',
          type: 'warning',
          text: `${highest.name} experiencing increased traffic.`,
          icon: Activity,
          color: '#f59e0b'
        });
      }
    }

    // Add generic ones
    insights.push({
      id: 'ins-4',
      type: 'info',
      text: 'Possible overall congestion after halftime.',
      icon: Zap,
      color: '#10b981'
    });

    return insights;
  };

  const insights = generateInsights();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <AnimatePresence>
        {insights.map(ins => (
          <motion.div
            key={ins.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              padding: '12px',
              background: 'rgba(15, 23, 42, 0.6)',
              border: `1px solid rgba(255,255,255,0.05)`,
              borderLeft: `3px solid ${ins.color}`,
              borderRadius: '8px',
              fontSize: '13px',
              color: '#cbd5e1',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px'
            }}
          >
            <ins.icon size={16} color={ins.color} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{ins.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
