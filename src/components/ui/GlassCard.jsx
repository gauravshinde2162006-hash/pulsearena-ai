import React from 'react';
import './GlassCard.css';

/**
 * A shared Glassmorphism card component with variants and hover effects.
 */
export function GlassCard({
  children,
  className = '',
  variant = 'default', // default | heavy | subtle
  hover = false,
  glow = false,
  ...props
}) {
  const classes = [
    'glass-card',
    variant === 'heavy' ? 'glass-heavy' : variant === 'subtle' ? 'glass-subtle' : 'glass',
    hover ? 'hover-lift' : '',
    glow ? 'glow' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
