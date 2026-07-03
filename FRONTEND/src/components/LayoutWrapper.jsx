import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import AnimatedBackground from './AnimatedBackground';
import { 
  Home, 
  Calendar, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Activity, 
  Menu,
  Sun,
  Moon,
  Clock,
  Compass,
  CheckCircle,
  FileText
} from 'lucide-react';

export default function LayoutWrapper({ children }) {
  const { user, role, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.body.classList.contains('dark-theme');
  });

  const toggleTheme = () => {
    const body = document.body;
    if (body.classList.contains('dark-theme')) {
      body.classList.remove('dark-theme');
      setIsDarkMode(false);
      localStorage.setItem('theme', 'light');
      showToast('Light mode activated', 'info');
    } else {
      body.classList.add('dark-theme');
      setIsDarkMode(true);
      localStorage.setItem('theme', 'dark');
      showToast('Dark mode activated', 'info');
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully', 'success');
    navigate('/login');
  };

  // Determine if the current route is an auth or landing page
  const isAuthPage = ['/', '/login', '/register'].includes(location.pathname);

  if (isAuthPage || !user) {
    return (
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'transparent', overflow: 'hidden' }}>
        <AnimatedBackground />
        
        <button
          onClick={toggleTheme}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 100,
            background: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: 'var(--shadow)',
            color: 'var(--text-h)'
          }}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {children}
      </div>
    );
  }

  // Define navigation items based on role
  const navItems = role === 'doctor' 
    ? [
        { name: 'Dashboard', path: '/doctor-dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'My Schedule', path: '/doctor-profile', icon: <Clock size={20} /> }
      ]
    : [
        { name: 'Find Doctors', path: '/home', icon: <Compass size={20} /> },
        { name: 'Appointments', path: '/dashboard', icon: <Calendar size={20} /> },
        { name: 'Profile', path: '/profile', icon: <User size={20} /> }
      ];

  return (
    <div className="layout-root" style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'transparent', overflow: 'hidden', position: 'relative' }}>
      <AnimatedBackground />
      
      {/* ─── DESKTOP SIDEBAR ─── */}
      <aside 
        className="desktop-sidebar glass-panel"
        style={{
          width: sidebarOpen ? '260px' : '80px',
          height: '100vh',
          position: 'sticky',
          top: 0,
          left: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 16px',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          borderRight: '1px solid var(--card-border)',
          backgroundColor: 'var(--card-bg)',
          borderRadius: 0,
          zIndex: 100,
          boxShadow: 'var(--shadow)',
          flexShrink: 0
        }}
      >
        {/* Brand / Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 8px' }}>
          <div 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '12px', 
              backgroundColor: 'var(--primary)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}
          >
            <Activity size={24} />
          </div>
          {sidebarOpen && (
            <motion.h3 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: 'var(--primary)' }}
            >
              MedPulse
            </motion.h3>
          )}
        </div>

        {/* Nav Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-muted)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  fontWeight: isActive ? '600' : '500',
                  transition: 'var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ display: 'flex', color: isActive ? 'white' : (isActive ? 'var(--primary)' : 'inherit') }}>{item.icon}</span>
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer controls (Theme & Logout) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
          <button
            onClick={toggleTheme}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '12px 16px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              width: '100%',
              fontWeight: '500',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-light)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            {sidebarOpen && <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '12px 16px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--danger)',
              cursor: 'pointer',
              width: '100%',
              fontWeight: '500',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--danger-bg)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div 
        className="main-layout" 
        style={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: '100vh',
          overflowX: 'hidden'
        }}
      >
        {/* Desktop Header */}
        <header 
          className="desktop-header glass-panel"
          style={{
            height: '70px',
            padding: '0 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 90,
            borderRadius: 0,
            borderBottom: '1px solid var(--card-border)',
            backgroundColor: 'var(--card-bg)'
          }}
        >
          <button
            className="toggle-sidebar-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-h)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg)'
            }}
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Role: <strong>{role.toUpperCase()}</strong></span>
            <div 
              style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--primary-light)', 
                color: 'var(--primary)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontWeight: '700',
                border: '1px solid var(--border)'
              }}
            >
              {user.fullName ? user.fullName.charAt(0).toUpperCase() : '?'}
            </div>
            <span style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-h)' }}>{user.fullName}</span>
          </div>
        </header>

        {/* Content Wrapper */}
        <main style={{ flexGrow: 1, padding: '40px', position: 'relative' }}>
          {children}
        </main>
      </div>

      {/* ─── MOBILE BOTTOM NAVIGATION ─── */}
      <nav 
        className="mobile-bottom-nav glass-panel"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '65px',
          backgroundColor: 'var(--card-bg)',
          borderTop: '1px solid var(--card-border)',
          display: 'none', // Managed by CSS media query
          justifyContent: 'space-around',
          alignItems: 'center',
          zIndex: 99,
          borderRadius: 0,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.05)'
        }}
      >
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                border: 'none',
                background: 'none',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '600',
                width: '60px',
                height: '100%'
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          );
        })}
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            border: 'none',
            background: 'none',
            color: 'var(--danger)',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: '600',
            width: '60px',
            height: '100%'
          }}
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </nav>
    </div>
  );
}
