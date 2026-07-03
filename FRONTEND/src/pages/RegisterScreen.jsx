import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, Lock, Stethoscope, ArrowLeft, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '../components/Input';
import Button from '../components/Button';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { showToast } = useToast();
  
  const userRole = role || 'patient';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    specialty: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match!", "error");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      try {
        const userList = JSON.parse(localStorage.getItem('all_users')) || [];
        const emailExists = userList.some(user => user.email.toLowerCase() === formData.email.toLowerCase());
        
        if (emailExists) {
          showToast("A user with this email address already exists!", "error");
          setIsLoading(false);
          return;
        }

        const uniqueId = Date.now().toString();

        const newUser = { 
          _id: uniqueId, 
          fullName: formData.fullName, 
          email: formData.email.toLowerCase(),
          specialty: userRole === 'doctor' ? (formData.specialty || 'General Physician') : undefined, 
          role: userRole,
          password: formData.password,
          rating: userRole === 'doctor' ? '4.8' : undefined,
          experience: userRole === 'doctor' ? '5' : undefined,
          hospital: userRole === 'doctor' ? 'Main City Clinic' : undefined,
          workingDays: userRole === 'doctor' ? 'Mon, Tue, Wed, Thu, Fri' : undefined,
          workingHours: userRole === 'doctor' ? '09:00 AM - 05:00 PM' : undefined,
          bio: userRole === 'doctor' ? 'Experienced medical specialist committed to patient safety and wellness.' : undefined
        };
        
        userList.push(newUser);
        localStorage.setItem('all_users', JSON.stringify(userList));
        
        showToast("Registration Successful! Please log in.", "success"); 
        navigate('/login'); 
        
      } catch (error) {
        console.error("Error saving to local storage:", error);
        showToast("Registration failed. Please try again.", "error");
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
      <div style={{ maxWidth: '440px', width: '100%' }}>
        <button 
          onClick={() => navigate('/login')} 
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
          <ArrowLeft size={16} /> Back to Login
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-panel" 
          style={{ padding: '40px 30px' }}
        >
          <h1 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.75rem', fontWeight: '800' }}>
            {userRole === 'doctor' ? 'Doctor Sign Up' : 'Patient Sign Up'}
          </h1>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '32px', fontSize: '14px' }}>
            Create an account to join MedPulse and access our platform.
          </p>
          
          <form onSubmit={handleSubmit} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Full Name"
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              icon={<User size={18} />}
              placeholder="e.g. Md Rafi Ahmed"
              required
            />

            {userRole === 'doctor' && (
              <Input
                label="Specialty"
                type="text"
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                icon={<Stethoscope size={18} />}
                placeholder="e.g. Cardiologist, Dermatologist..."
                required
              />
            )}
            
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

            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              icon={<Lock size={18} />}
              placeholder="••••••••"
              required
            />
            
            <Button 
              type="submit" 
              loading={isLoading}
              icon={<UserPlus size={18} />}
              style={{ width: '100%', marginTop: '10px' }}
            >
              Create Account
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '14px', marginBottom: 0 }}>
            Already have an account?{' '}
            <button 
              onClick={() => navigate('/login')} 
              className="link-btn"
              style={{ fontSize: '14px', border: 'none', background: 'none', padding: 0 }}
            >
              Log in
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
