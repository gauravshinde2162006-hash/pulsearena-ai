import React, { useState, useEffect } from 'react';
import { GlassCard } from './GlassCard';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';
import './MetricCard.css';

export const MetricCard = React.memo(function MetricCard({
  title,
  value,
  numericValue,
  formatter = (v) => String(v),
  subtitle,
  trend = 'none', // 'up' | 'down' | 'none'
  trendValue,
  icon: Icon,
  color = 'primary', // primary | success | warning | danger | info
  className = ''
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  
  // Track value changes for the pulse animation
  const [pulse, setPulse] = useState(false);
  const watchValue = numericValue !== undefined ? numericValue : value;

  useEffect(() => {
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 300);
    return () => clearTimeout(t);
  }, [watchValue]);

  const safeNumericValue = numericValue !== undefined && Number.isFinite(numericValue) ? numericValue : undefined;
  const safeValue = value || 'N/A';
  const displayTrendValue = trendValue || 'Stable';
  const ariaLabelText = `${title}: ${safeNumericValue !== undefined ? formatter(safeNumericValue) : safeValue}. ${trend !== 'none' ? `Trend: ${displayTrendValue}` : ''}`;

  return (
    <motion.div 
      animate={pulse ? { scale: 1.02, filter: 'brightness(1.2)' } : { scale: 1, filter: 'brightness(1)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      tabIndex={0}
      aria-label={ariaLabelText}
      role="region"
    >
      <GlassCard hover className={`metric-card color-${color} ${className}`} style={{ position: 'relative', overflow: 'hidden' }}>
        
        {/* Shimmer effect overlay */}
        <div className="card-shimmer"></div>

        <div className="metric-header">
          <span className="metric-title">{title}</span>
          {Icon && (
            <div className="metric-icon-wrapper">
              <Icon size={18} className="metric-icon" />
            </div>
          )}
        </div>
        
        <div className="metric-content" aria-hidden="true">
          {safeNumericValue !== undefined ? (
            <AnimatedCounter value={safeNumericValue} formatter={formatter} className="metric-value text-display" />
          ) : (
            <span className="metric-value text-display">{safeValue}</span>
          )}
          
          {(trendValue || subtitle) && (
            <div className="metric-footer">
              {trend !== 'none' && (
                <div className={`metric-trend trend-${trend}`}>
                  <TrendIcon size={14} />
                  <span>{displayTrendValue}</span>
                </div>
              )}
              {subtitle && <span className="metric-subtitle">{subtitle}</span>}
            </div>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
});
