import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, LogIn, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '../components/Input';
import Button from '../components/Button';

export default function LoginScreen() {
  const navigate = useNavigate();
  const { login, role } = useAuth();
  const { showToast } = useToast();
  
  const portalRole = role || 'patient';

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const userList = JSON.parse(localStorage.getItem('all_users')) || [];
      const matchedUser = userList.find(
        (user) => user.email.toLowerCase() === formData.email.toLowerCase() && user.password === formData.password
      );

      if (matchedUser) {
        if (matchedUser.role !== portalRole) {
          showToast(`Access Denied! You are registered as a ${matchedUser.role}, but you are trying to log into the ${portalRole} portal.`, 'error');
          setIsLoading(false);
          return;
        }

        login(matchedUser, portalRole, 'fake-test-token-123');
        showToast("Welcome back! Login successful.", "success");

        if (matchedUser.role === 'doctor') {
          navigate('/doctor-dashboard');
        } else {
          navigate('/home');
        }
      } else {
        showToast("Invalid email or password. Have you registered yet?", "error");
      }
      setIsLoading(false);
    }, 800);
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
      <div style={{ maxWidth: '420px', width: '100%' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--primary)', 
            cursor: 'pointer', 
            marginBottom: '20px', 
            fontSize: '15px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <ArrowLeft size={16} /> Back to Selection
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-panel" 
          style={{ padding: '40px 30px' }}
        >
          <h1 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.75rem', fontWeight: '800' }}>
            {portalRole === 'doctor' ? 'Doctor Login' : 'Patient Login'}
          </h1>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '32px', fontSize: '14px' }}>
            Enter your credentials to access the secure clinical portal.
          </p>
          
          <form onSubmit={handleSubmit} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              icon={<Mail size={18} />}
              placeholder="you@example.com"
              required
            />
            
            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              icon={<Lock size={18} />}
              placeholder="••••••••"
              required
            />
            
            <Button 
              type="submit" 
              loading={isLoading}
              icon={<LogIn size={18} />}
              style={{ width: '100%', marginTop: '10px' }}
            >
              Log In
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '14px', marginBottom: 0 }}>
            Don't have an account?{' '}
            <button 
              onClick={() => navigate('/register')} 
              className="link-btn"
              style={{ fontSize: '14px', border: 'none', background: 'none', padding: 0 }}
            >
              Register here
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
