import React from 'react';
import { motion } from 'framer-motion';
import { Spinner } from './Loader';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  onClick,
  type = 'button',
  style = {},
  ...props
}) {
  // Styles based on variant
  const bgStyles = {
    primary: {
      backgroundColor: 'var(--primary)',
      color: 'white',
      border: 'none',
    },
    secondary: {
      backgroundColor: 'var(--border)',
      color: 'var(--text-h)',
      border: 'none',
    },
    danger: {
      backgroundColor: 'var(--danger)',
      color: 'white',
      border: 'none',
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--primary)',
      border: '1.5px solid var(--primary)',
    },
    glass: {
      backgroundColor: 'var(--card-bg)',
      color: 'var(--text-h)',
      border: '1px solid var(--card-border)',
      backdropFilter: 'blur(8px)',
    }
  };

  const sizeStyles = {
    sm: {
      padding: '8px 14px',
      fontSize: '13px',
      borderRadius: '8px',
    },
    md: {
      padding: '12px 20px',
      fontSize: '14.5px',
      borderRadius: '12px',
    },
    lg: {
      padding: '16px 28px',
      fontSize: '16px',
      borderRadius: '16px',
    }
  };

  const currentBg = bgStyles[variant] || bgStyles.primary;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  const isBtnDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isBtnDisabled}
      whileHover={isBtnDisabled ? {} : { y: -2, scale: 1.01 }}
      whileTap={isBtnDisabled ? {} : { y: 0, scale: 0.98 }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontFamily: 'var(--sans)',
        fontWeight: '600',
        cursor: isBtnDisabled ? 'not-allowed' : 'pointer',
        opacity: isBtnDisabled ? 0.7 : 1,
        transition: 'background-color 0.15s, border-color 0.15s, box-shadow 0.15s',
        ...currentBg,
        ...currentSize,
        ...style
      }}
      onMouseEnter={(e) => {
        if (isBtnDisabled) return;
        if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--primary-hover)';
        if (variant === 'danger') e.currentTarget.style.backgroundColor = 'var(--danger-text)';
        if (variant === 'outline') e.currentTarget.style.backgroundColor = 'var(--primary-light)';
        if (variant === 'glass') e.currentTarget.style.borderColor = 'var(--primary)';
      }}
      onMouseLeave={(e) => {
        if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--primary)';
        if (variant === 'danger') e.currentTarget.style.backgroundColor = 'var(--danger)';
        if (variant === 'outline') e.currentTarget.style.backgroundColor = 'transparent';
        if (variant === 'glass') e.currentTarget.style.borderColor = 'var(--card-border)';
      }}
      {...props}
    >
      {loading ? (
        <Spinner size={18} color={variant === 'outline' || variant === 'glass' ? 'var(--primary)' : 'white'} />
      ) : (
        <>
          {icon && <span style={{ display: 'flex' }}>{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </motion.button>
  );
}
