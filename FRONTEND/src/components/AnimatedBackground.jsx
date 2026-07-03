import React, { useEffect, useState, useMemo } from 'react';

export default function AnimatedBackground() {
  const [isDark, setIsDark] = useState(() => document.body.classList.contains('dark-theme'));
  const [isTabVisible, setIsTabVisible] = useState(true);

  // 1. Reactive Theme Detection (MutationObserver)
  useEffect(() => {
    const handleClassChange = () => {
      setIsDark(document.body.classList.contains('dark-theme'));
    };

    const observer = new MutationObserver(handleClassChange);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  // 2. Performance: Pause animations when tab is inactive
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // 3. Staggered static configs for the floating particles (resolution independent)
  const particlesConfig = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: `${(i * 7) + (Math.random() * 4)}%`,
      delay: `${i * -2.2}s`,
      duration: `${30 + (Math.random() * 20)}s`,
      driftX: `${(i % 2 === 0 ? 1 : -1) * (20 + (Math.random() * 40))}px`,
      size: `${2.5 + (i % 3)}px`
    }));
  }, []);

  // 4. Staggered stationary background stars for Dark Mode depth
  const starsConfig = useMemo(() => {
    return Array.from({ length: 35 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${1 + (Math.random() * 1.5)}px`,
      opacity: 0.15 + (Math.random() * 0.45)
    }));
  }, []);

  // 5. Opacities and colors mapping for particles
  const particleStyles = isDark 
    ? {
        color: 'rgba(150, 225, 255, 0.35)',
        opacity: 0.45
      }
    : {
        color: 'rgba(99, 102, 241, 0.35)', // Richer indigo tint in light mode
        opacity: 0.45
      };

  const playState = isTabVisible ? 'running' : 'paused';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -10,
        overflow: 'hidden',
        pointerEvents: 'none',
        transform: 'translateZ(0)' // Force compositor layer
      }}
    >
      {/* ─── LAYER 1a: Permanent Light Mode Gradient Backdrop (Opaque) ─── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #ffffff 0%, #f4f6fa 60%, #eef1f6 100%)'
        }}
      />

      {/* ─── LAYER 1b: Dark Mode Gradient Overlay (Fades on top of backdrop to prevent flash) ─── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #050b18 0%, #0c142c 50%, #070d1c 100%)',
          opacity: isDark ? 1 : 0,
          transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      />

      {/* ─── LAYER 2a: Light Mode Ambient Glow ─── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 30% 40%, rgba(210, 220, 240, 0.3) 0%, transparent 60%)',
          opacity: isDark ? 0 : 1,
          transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      />

      {/* ─── LAYER 2b: Dark Mode Ambient Glow ─── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 70% 30%, rgba(59, 130, 246, 0.1) 0%, transparent 60%)',
          opacity: isDark ? 1 : 0,
          transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      />

      {/* ─── LAYER 3: Midnight Stars (Dark Mode Only) ─── */}
      <div 
        style={{ 
          position: 'absolute', 
          inset: 0, 
          opacity: isDark ? 1 : 0, 
          transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: 'none' 
        }}
      >
        {starsConfig.map((s) => (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              backgroundColor: '#ffffff',
              borderRadius: '50%',
              opacity: s.opacity,
            }}
          />
        ))}
      </div>

      {/* ─── LAYER 4: Volumetric Smoke Wave Ribbon 1 (Flows Right) ─── */}
      <div 
        className="smoke-wave-container"
        style={{
          animation: 'wave-flow-right 40s infinite linear',
          animationPlayState: playState,
          top: '-5%',
          height: '100%',
          opacity: 0.95
        }}
      >
        <svg className="smoke-wave-svg" viewBox="0 0 2000 600" preserveAspectRatio="none" fill="none">
          <defs>
            {/* Gradients */}
            <linearGradient id="w1-light" x1="0%" y1="0%" x2="100%" y2="0%">
              {/* Higher opacities for better visibility */}
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0" />
              <stop offset="18%" stopColor="#4f46e5" stopOpacity="0.28" />
              <stop offset="36%" stopColor="#6366f1" stopOpacity="0.14" />
              <stop offset="50%" stopColor="#4f46e5" stopOpacity="0" />
              <stop offset="50%" stopColor="#4f46e5" stopOpacity="0" />
              <stop offset="68%" stopColor="#4f46e5" stopOpacity="0.28" />
              <stop offset="86%" stopColor="#6366f1" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w1-light-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              {/* Rich Indigo Highlight instead of white highlight */}
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0" />
              <stop offset="20%" stopColor="#818cf8" stopOpacity="0.38" />
              <stop offset="35%" stopColor="#c7d2fe" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0" />
              <stop offset="70%" stopColor="#818cf8" stopOpacity="0.38" />
              <stop offset="85%" stopColor="#c7d2fe" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
            </linearGradient>
            
            <linearGradient id="w1-dark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="18%" stopColor="#3b82f6" stopOpacity="0.16" />
              <stop offset="36%" stopColor="#1d4ed8" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="68%" stopColor="#3b82f6" stopOpacity="0.16" />
              <stop offset="86%" stopColor="#1d4ed8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w1-dark-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0" />
              <stop offset="18%" stopColor="#60a5fa" stopOpacity="0.25" />
              <stop offset="36%" stopColor="#93c5fd" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0" />
              <stop offset="68%" stopColor="#60a5fa" stopOpacity="0.25" />
              <stop offset="86%" stopColor="#93c5fd" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* LIGHT MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 0 : 1, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,250 C 250,150 500,350 750,250 C 850,210 950,230 1000,250 C 1250,150 1500,350 1750,250 C 1850,210 1950,230 2000,250" 
              stroke="url(#w1-light)" strokeWidth="140" strokeLinecap="round" style={{ filter: 'blur(55px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,250 C 250,150 500,350 750,250 C 850,210 950,230 1000,250 C 1250,150 1500,350 1750,250 C 1850,210 1950,230 2000,250" 
              stroke="url(#w1-light)" strokeWidth="75" strokeLinecap="round" style={{ filter: 'blur(22px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,248 C 250,148 500,348 750,248 C 850,208 950,228 1000,248 C 1250,148 1500,348 1750,248 C 1850,208 1950,228 2000,248" 
              stroke="url(#w1-light-highlight)" strokeWidth="28" strokeLinecap="round" style={{ filter: 'blur(10px)' }}
            />
          </g>

          {/* DARK MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 1 : 0, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,250 C 250,150 500,350 750,250 C 850,210 950,230 1000,250 C 1250,150 1500,350 1750,250 C 1850,210 1950,230 2000,250" 
              stroke="url(#w1-dark)" strokeWidth="140" strokeLinecap="round" style={{ filter: 'blur(55px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,250 C 250,150 500,350 750,250 C 850,210 950,230 1000,250 C 1250,150 1500,350 1750,250 C 1850,210 1950,230 2000,250" 
              stroke="url(#w1-dark)" strokeWidth="75" strokeLinecap="round" style={{ filter: 'blur(22px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,248 C 250,148 500,348 750,248 C 850,208 950,228 1000,248 C 1250,148 1500,348 1750,248 C 1850,208 1950,228 2000,248" 
              stroke="url(#w1-dark-highlight)" strokeWidth="28" strokeLinecap="round" style={{ filter: 'blur(10px)' }}
            />
          </g>
        </svg>
      </div>

      {/* ─── LAYER 5: Volumetric Smoke Wave Ribbon 2 (Flows Left) ─── */}
      <div 
        className="smoke-wave-container"
        style={{
          animation: 'wave-flow-left 52s infinite linear',
          animationPlayState: playState,
          top: '10%',
          height: '100%',
          opacity: 0.85
        }}
      >
        <svg className="smoke-wave-svg" viewBox="0 0 2000 600" preserveAspectRatio="none" fill="none">
          <defs>
            {/* Gradients */}
            <linearGradient id="w2-light" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
              <stop offset="20%" stopColor="#7c3aed" stopOpacity="0.25" />
              <stop offset="40%" stopColor="#ddd6fe" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="0" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="0" />
              <stop offset="70%" stopColor="#7c3aed" stopOpacity="0.25" />
              <stop offset="90%" stopColor="#ddd6fe" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w2-light-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="18%" stopColor="#a78bfa" stopOpacity="0.35" />
              <stop offset="38%" stopColor="#ddd6fe" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="68%" stopColor="#a78bfa" stopOpacity="0.35" />
              <stop offset="88%" stopColor="#ddd6fe" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
            
            <linearGradient id="w2-dark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="20%" stopColor="#8b5cf6" stopOpacity="0.14" />
              <stop offset="40%" stopColor="#6d28d9" stopOpacity="0.07" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="70%" stopColor="#8b5cf6" stopOpacity="0.14" />
              <stop offset="90%" stopColor="#6d28d9" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w2-dark-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="20%" stopColor="#a78bfa" stopOpacity="0.24" />
              <stop offset="40%" stopColor="#c084fc" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="70%" stopColor="#a78bfa" stopOpacity="0.24" />
              <stop offset="90%" stopColor="#c084fc" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* LIGHT MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 0 : 1, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,350 C 200,450 450,200 700,350 C 800,410 900,380 1000,350 C 1250,450 1450,200 1700,350 C 1800,410 1900,380 2000,350" 
              stroke="url(#w2-light)" strokeWidth="150" strokeLinecap="round" style={{ filter: 'blur(60px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,350 C 200,450 450,200 700,350 C 800,410 900,380 1000,350 C 1250,450 1450,200 1700,350 C 1800,410 1900,380 2000,350" 
              stroke="url(#w2-light)" strokeWidth="82" strokeLinecap="round" style={{ filter: 'blur(25px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,354 C 200,454 450,204 700,354 C 800,414 900,384 1000,354 C 1200,454 1450,204 1700,354 C 1800,414 1900,384 2000,354" 
              stroke="url(#w2-light-highlight)" strokeWidth="30" strokeLinecap="round" style={{ filter: 'blur(12px)' }}
            />
          </g>

          {/* DARK MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 1 : 0, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,350 C 200,450 450,200 700,350 C 800,410 900,380 1000,350 C 1250,450 1450,200 1700,350 C 1800,410 1900,380 2000,350" 
              stroke="url(#w2-dark)" strokeWidth="150" strokeLinecap="round" style={{ filter: 'blur(60px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,350 C 200,450 450,200 700,350 C 800,410 900,380 1000,350 C 1250,450 1450,200 1700,350 C 1800,410 1900,380 2000,350" 
              stroke="url(#w2-dark)" strokeWidth="82" strokeLinecap="round" style={{ filter: 'blur(25px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,354 C 200,454 450,204 700,354 C 800,414 900,384 1000,354 C 1200,454 1450,204 1700,354 C 1800,414 1900,384 2000,354" 
              stroke="url(#w2-dark-highlight)" strokeWidth="30" strokeLinecap="round" style={{ filter: 'blur(12px)' }}
            />
          </g>
        </svg>
      </div>

      {/* ─── LAYER 6: Volumetric Smoke Wave Ribbon 3 (Flows Right) ─── */}
      <div 
        className="smoke-wave-container"
        style={{
          animation: 'wave-flow-right 65s infinite linear',
          animationPlayState: playState,
          top: '25%',
          height: '100%',
          opacity: 0.9
        }}
      >
        <svg className="smoke-wave-svg" viewBox="0 0 2000 600" preserveAspectRatio="none" fill="none">
          <defs>
            {/* Gradients */}
            <linearGradient id="w3-light" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0891b2" stopOpacity="0" />
              <stop offset="15%" stopColor="#0891b2" stopOpacity="0.22" />
              <stop offset="35%" stopColor="#22d3ee" stopOpacity="0.10" />
              <stop offset="50%" stopColor="#0891b2" stopOpacity="0" />
              <stop offset="50%" stopColor="#0891b2" stopOpacity="0" />
              <stop offset="65%" stopColor="#0891b2" stopOpacity="0.22" />
              <stop offset="85%" stopColor="#22d3ee" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w3-light-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="15%" stopColor="#06b6d4" stopOpacity="0.32" />
              <stop offset="35%" stopColor="#bae6fd" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="65%" stopColor="#06b6d4" stopOpacity="0.32" />
              <stop offset="85%" stopColor="#bae6fd" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
            
            <linearGradient id="w3-dark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="15%" stopColor="#06b6d4" stopOpacity="0.14" />
              <stop offset="35%" stopColor="#0891b2" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="65%" stopColor="#06b6d4" stopOpacity="0.14" />
              <stop offset="85%" stopColor="#0891b2" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="w3-dark-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="15%" stopColor="#22d3ee" stopOpacity="0.25" />
              <stop offset="35%" stopColor="#e0f7fa" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="50%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="65%" stopColor="#22d3ee" stopOpacity="0.25" />
              <stop offset="85%" stopColor="#e0f7fa" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* LIGHT MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 0 : 1, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,450 C 300,350 550,550 800,450 C 880,410 940,430 1000,450 C 1300,350 1550,550 1800,450 C 1880,410 1940,430 2000,450" 
              stroke="url(#w3-light)" strokeWidth="160" strokeLinecap="round" style={{ filter: 'blur(65px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,450 C 300,350 550,550 800,450 C 880,410 940,430 1000,450 C 1300,350 1550,550 1800,450 C 1880,410 1940,430 2000,450" 
              stroke="url(#w3-light)" strokeWidth="85" strokeLinecap="round" style={{ filter: 'blur(26px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,446 C 300,346 550,546 800,446 C 880,406 940,426 1000,446 C 1300,346 1550,546 1800,446 C 1880,406 1940,426 2000,446" 
              stroke="url(#w3-light-highlight)" strokeWidth="32" strokeLinecap="round" style={{ filter: 'blur(12px)' }}
            />
          </g>

          {/* DARK MODE VOLUMETRIC GROUP */}
          <g style={{ opacity: isDark ? 1 : 0, transition: 'opacity 1000ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
            {/* Ambient Base */}
            <path 
              d="M 0,450 C 300,350 550,550 800,450 C 880,410 940,430 1000,450 C 1300,350 1550,550 1800,450 C 1880,410 1940,430 2000,450" 
              stroke="url(#w3-dark)" strokeWidth="160" strokeLinecap="round" style={{ filter: 'blur(65px)' }}
            />
            {/* Core Body */}
            <path 
              d="M 0,450 C 300,350 550,550 800,450 C 880,410 940,430 1000,450 C 1300,350 1550,550 1800,450 C 1880,410 1940,430 2000,450" 
              stroke="url(#w3-dark)" strokeWidth="85" strokeLinecap="round" style={{ filter: 'blur(26px)' }}
            />
            {/* Highlight Ribbon */}
            <path 
              d="M 0,446 C 300,346 550,546 800,446 C 880,406 940,426 1000,446 C 1300,346 1550,546 1800,446 C 1880,406 1940,426 2000,446" 
              stroke="url(#w3-dark-highlight)" strokeWidth="32" strokeLinecap="round" style={{ filter: 'blur(12px)' }}
            />
          </g>
        </svg>
      </div>

      {/* ─── LAYER 7: Tiny Floating Particles ─── */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {particlesConfig.map((p) => (
          <div
            key={p.id}
            className="floating-particle"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
              animationPlayState: playState,
              '--drift-x': p.driftX,
              '--particle-color': particleStyles.color,
              '--particle-opacity': particleStyles.opacity,
              transition: 'background-color 1000ms cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          />
        ))}
      </div>
    </div>
  );
}
