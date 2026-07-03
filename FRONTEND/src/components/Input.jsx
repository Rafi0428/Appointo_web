import React from 'react';

export default function Input({
  label = null,
  icon = null,
  error = null,
  style = {},
  ...props
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label 
          style={{ 
            fontSize: '13.5px', 
            fontWeight: '600', 
            color: 'var(--text-h)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {label}
        </label>
      )}
      
      <div style={{ position: 'relative', width: '100%' }}>
        {icon && (
          <span 
            style={{ 
              position: 'absolute', 
              left: '14px', 
              top: '12px', 
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {icon}
          </span>
        )}
        
        <input
          style={{
            width: '100%',
            paddingLeft: icon ? '42px' : '14px',
            paddingRight: '14px',
            height: '46px',
            boxSizing: 'border-box',
            borderColor: error ? 'var(--danger)' : 'var(--border)',
            ...style
          }}
          {...props}
        />
      </div>
      
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--danger)', fontWeight: '500', marginTop: '2px' }}>
          {error}
        </span>
      )}
    </div>
  );
}
