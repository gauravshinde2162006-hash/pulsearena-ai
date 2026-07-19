import React, { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export function AnimatedCounter({ 
  value, 
  formatter = (v) => Math.round(v).toString(),
  className = "" 
}) {
  // We use a spring for that bouncy, natural Apple/Google feel
  const safeValue = Number.isFinite(value) ? value : 0;
  const spring = useSpring(safeValue, { mass: 1, stiffness: 75, damping: 15 });
  
  // Transform the spring value to a formatted string
  const displayValue = useTransform(spring, (current) => formatter(current));

  useEffect(() => {
    spring.set(safeValue);
  }, [safeValue, spring]);

  return <motion.span className={className}>{displayValue}</motion.span>;
}
