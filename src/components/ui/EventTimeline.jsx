import React from 'react';
import { useSimulationStore } from '../../stores';
import { motion } from 'framer-motion';

const EVENTS_SEQ = [
  'Kickoff', 'Goal', 'Crowd Surge', 'Food Rush', 'Rain', 'Medical Emergency', 'Power Failure', 'Fire', 'Evacuation', 'Recovery'
];

export const EventTimeline = React.memo(function EventTimeline() {
  const timelineIndex = useSimulationStore(s => s.timelineIndex);

  return (
    <div style={{ 
      position: 'absolute',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(24px)',
      padding: '12px 24px',
      borderRadius: '30px',
      border: '1px solid rgba(255,255,255,0.1)',
      zIndex: 20,
      boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
    }}
    role="region"
    aria-label="Simulation Event Timeline"
    >
      
      {EVENTS_SEQ.map((evt, idx) => {
        const isPast = idx < timelineIndex;
        const isCurrent = idx === timelineIndex;
        const isFuture = idx > timelineIndex;

        let color = '#64748b'; // default future
        if (isCurrent) color = '#3b82f6';
        if (isPast) color = '#10b981';
        
        if (isCurrent && ['Crowd Surge', 'Rain'].includes(evt)) color = '#f59e0b';
        if (isCurrent && ['Medical Emergency', 'Power Failure', 'Fire', 'Evacuation'].includes(evt)) color = '#ef4444';

        return (
          <React.Fragment key={evt}>
            <motion.div 
              layout
              animate={{ 
                scale: isCurrent ? 1.1 : 1,
                opacity: isFuture ? 0.4 : isPast ? 0.6 : 1
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                minWidth: '80px'
              }}
              tabIndex={0}
              aria-label={`${evt}: ${isCurrent ? 'Current Phase' : isPast ? 'Completed' : 'Upcoming'}`}
            >
              <div style={{ 
                width: isCurrent ? '12px' : '8px', 
                height: isCurrent ? '12px' : '8px', 
                borderRadius: '50%', 
                background: color,
                boxShadow: isCurrent ? `0 0 10px ${color}` : 'none'
              }} />
              <span style={{ 
                fontSize: '10px', 
                fontWeight: isCurrent ? 700 : 500, 
                color: isCurrent ? 'white' : '#cbd5e1',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                textAlign: 'center'
              }}>
                {evt}
              </span>
            </motion.div>

            {/* Connecting Line */}
            {idx < EVENTS_SEQ.length - 1 && (
              <div style={{
                width: '30px',
                height: '2px',
                background: idx < timelineIndex ? '#10b981' : 'rgba(255,255,255,0.1)'
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
});
