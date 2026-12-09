import { motion } from 'framer-motion';

const variants = {
  up: { y: 26, opacity: 0 },
  down: { y: -20, opacity: 0 },
  left: { x: -28, opacity: 0 },
  right: { x: 28, opacity: 0 },
  none: { opacity: 0 },
};

/**
 * Fades content in as it enters the viewport. Deliberately subtle — the site
 * should feel calm, not animated.
 */
export default function Reveal({
  children,
  delay = 0,
  direction = 'up',
  duration = 0.75,
  className,
  as = 'div',
  ...rest
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      initial={variants[direction] || variants.up}
      whileInView={{ x: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.18, margin: '0px 0px -60px 0px' }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
}
