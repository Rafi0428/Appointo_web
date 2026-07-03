import React from 'react';
import { motion } from 'framer-motion';

// Premium pulse/spinner loader
export const Spinner = ({ size = 40, color = 'var(--primary)' }) => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
      <motion.div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: `3px solid ${color}`,
          borderTopColor: 'transparent',
        }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      />
    </div>
  );
};

// Full screen overlay loader
export const ScreenLoader = () => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'var(--bg)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '15px'
      }}
    >
      <Spinner size={50} />
      <motion.p
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ repeat: Infinity, repeatType: 'reverse', duration: 1 }}
        style={{ fontWeight: '500', color: 'var(--text-muted)', fontSize: '15px' }}
      >
        Loading clinic portal...
      </motion.p>
    </div>
  );
};

// Shimmer Skeleton block
export const SkeletonBlock = ({ width = '100%', height = '20px', borderRadius = 'var(--radius-sm)', margin = '10px 0' }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        margin,
        backgroundColor: 'var(--border)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <motion.div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
        }}
        animate={{ x: ['-100%', '100%'] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
      />
    </div>
  );
};

// Skeleton Card for Doctor lists
export const DoctorCardSkeleton = () => {
  return (
    <div 
      className="glass-panel"
      style={{ 
        padding: '20px', 
        marginBottom: '15px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}
    >
      <div style={{ flexGrow: 1, marginRight: '20px' }}>
        <SkeletonBlock width="40%" height="24px" />
        <SkeletonBlock width="25%" height="16px" />
        <SkeletonBlock width="50%" height="16px" />
        <SkeletonBlock width="35%" height="14px" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px', width: '80px' }}>
        <SkeletonBlock width="50px" height="24px" borderRadius="8px" />
        <SkeletonBlock width="70px" height="36px" borderRadius="8px" />
      </div>
    </div>
  );
};
