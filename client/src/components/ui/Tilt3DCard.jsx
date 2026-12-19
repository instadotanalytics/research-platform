import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const Tilt3DCard = ({
  children,
  className = '',
  as = 'div',
}) => {
  const prefersReduced = useReducedMotion();
  const Component = motion[as] || motion.div;

  return (
    <Component
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`relative transition-shadow duration-300 ${className}`}
    >
      {children}
    </Component>
  );
};

export default Tilt3DCard;
