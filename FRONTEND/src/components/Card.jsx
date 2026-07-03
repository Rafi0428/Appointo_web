import React from 'react';
import { motion } from 'framer-motion';

export default function Card({
  children,
  title = null,
  subtitle = null,
  interactive = false,
  onClick = null,
  style = {},
  ...props
}) {
  const isClickable = !!onClick || interactive;

  const cardStyle = {
    padding: '24px',
    backgroundColor: 'var(--card-bg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid var(--card-border)',
    boxShadow: 'var(--shadow)',
    borderRadius: 'var(--radius)',
    display: 'flex',
    flexDirection: 'column',
    cursor: isClickable ? 'pointer' : 'default',
    ...style
  };

  if (isClickable) {
    return (
      <motion.div
        onClick={onClick}
        whileHover={{ y: -4, scale: 1.01 }}
        style={cardStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'hsla(var(--primary-hue), 100%, 50%, 0.2)';
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--card-border)';
          e.currentTarget.style.boxShadow = 'var(--shadow)';
        }}
        {...props}
      >
        {title && <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-h)', fontWeight: '700' }}>{title}</h3>}
        {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: '0 0 16px 0' }}>{subtitle}</p>}
        {children}
      </motion.div>
    );
  }

  return (
    <div style={cardStyle} {...props}>
      {title && <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-h)', fontWeight: '700' }}>{title}</h3>}
      {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: '0 0 16px 0' }}>{subtitle}</p>}
      {children}
    </div>
  );
}
