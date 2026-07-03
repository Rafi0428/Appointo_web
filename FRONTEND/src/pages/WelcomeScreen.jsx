import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, UserCog } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WelcomeScreen() {
  const navigate = useNavigate();
  const { updateRole } = useAuth();

  const handleRoleSelection = (role) => {
    updateRole(role);
    navigate('/login');
  };

  return (
    <div 
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, hsl(210, 100%, 96%) 0%, hsl(220, 33%, 98%) 100%)',
        padding: '20px'
      }}
    >
      <div 
        style={{
          maxWidth: '800px',
          width: '100%',
          textAlign: 'center'
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 
            style={{ 
              color: 'var(--primary)', 
              fontSize: '3rem', 
              fontWeight: '800', 
              marginBottom: '10px',
              letterSpacing: '-0.03em'
            }}
          >
            MedPulse Clinic
          </h1>
          <p 
            style={{ 
              color: 'var(--text-muted)', 
              fontSize: '1.2rem', 
              fontWeight: '400',
              marginBottom: '50px' 
            }}
          >
            Your health, our commitment. Please select your portal role to continue.
          </p>
        </motion.div>

        <div 
          style={{ 
            display: 'flex', 
            gap: '24px', 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}
        >
          {/* Doctor Card */}
          <motion.div 
            onClick={() => handleRoleSelection('doctor')}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="glass-panel"
            style={{ 
              flex: '1 1 300px',
              maxWidth: '350px',
              cursor: 'pointer', 
              padding: '40px 30px', 
              border: '1px solid var(--card-border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <div 
              style={{ 
                width: '80px', 
                height: '80px', 
                borderRadius: '20px', 
                backgroundColor: 'var(--primary-light)', 
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '24px'
              }}
            >
              <Stethoscope size={40} />
            </div>
            <h2 style={{ margin: '0 0 12px 0', fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-h)' }}>
              I am a Doctor
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0, lineHeight: '1.5' }}>
              Access your daily dashboard, check appointment schedules, and manage patient consultation statuses.
            </p>
          </motion.div>

          {/* Patient Card */}
          <motion.div 
            onClick={() => handleRoleSelection('patient')}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="glass-panel"
            style={{ 
              flex: '1 1 300px',
              maxWidth: '350px',
              cursor: 'pointer', 
              padding: '40px 30px', 
              border: '1px solid var(--card-border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <div 
              style={{ 
                width: '80px', 
                height: '80px', 
                borderRadius: '20px', 
                backgroundColor: 'var(--success-bg)', 
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '24px'
              }}
            >
              <UserCog size={40} />
            </div>
            <h2 style={{ margin: '0 0 12px 0', fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-h)' }}>
              I am a Patient
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0, lineHeight: '1.5' }}>
              Explore available specialist doctors, consult schedules, book new visits, and view appointment history.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
