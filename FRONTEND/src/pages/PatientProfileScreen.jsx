import React, { useState, useEffect } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import { Save, User, FileText, Settings, Phone, MapPin, Heart, Scale, Mail } from 'lucide-react';

const STATES_OF_INDIA = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 
  'Karnataka', 'Kerala', 'Maharashtra', 'Punjab', 'Rajasthan', 
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'
];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const WEIGHT_OPTIONS = Array.from({ length: 121 }, (_, i) => i + 30);

export default function PatientProfileScreen() {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();
  const { showToast } = useToast();
  
  const currentUser = user || {};
  const uniqueId = currentUser._id || currentUser.id || currentUser.email || 'guest';
  const storageKey = `profile_${uniqueId}`;

  const [activeTab, setActiveTab] = useState('personal');
  const [profileData, setProfileData] = useState({
    fullName: currentUser.fullName || '',
    email: currentUser.email || '',
    phone: '',
    location: '',
    weight: '',
    bloodGroup: '',
    medicalConditions: '',
    allergies: '',
    emergencyContact: ''
  });

  useEffect(() => {
    const savedProfile = localStorage.getItem(storageKey);
    if (savedProfile) {
      setProfileData(JSON.parse(savedProfile));
    } else {
      setProfileData({
        fullName: currentUser.fullName || '',
        email: currentUser.email || '',
        phone: '',
        location: '',
        weight: '',
        bloodGroup: '',
        medicalConditions: '',
        allergies: '',
        emergencyContact: ''
      });
    }
  }, [uniqueId, storageKey, currentUser.fullName, currentUser.email]); 

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(storageKey, JSON.stringify(profileData));

    // Update session user name if changed
    if (profileData.fullName !== currentUser.fullName) {
      const updatedUser = { ...currentUser, fullName: profileData.fullName };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      refreshUser();
      
      // Update in all_users as well
      let allUsers = JSON.parse(localStorage.getItem('all_users')) || [];
      allUsers = allUsers.map(u => u._id === updatedUser._id ? { ...u, fullName: profileData.fullName } : u);
      localStorage.setItem('all_users', JSON.stringify(allUsers));
    }

    showToast('Patient health profile saved successfully!', 'success');
  };

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const avatarInitial = profileData.fullName ? profileData.fullName.charAt(0).toUpperCase() : '?';

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      <h1 style={{ marginBottom: '32px', fontSize: '1.85rem', fontWeight: '800' }}>My Profile</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '30px', alignItems: 'start' }} className="details-grid">
        
        {/* Left Card: Summary & Tab Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
            <div 
              style={{ 
                width: '88px', 
                height: '88px', 
                backgroundColor: 'var(--primary)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: 'white', 
                fontSize: '36px', 
                fontWeight: '700',
                margin: '0 auto 16px auto',
                boxShadow: 'var(--shadow)'
              }}
            >
              {avatarInitial}
            </div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-h)', fontWeight: '700' }}>
              {profileData.fullName || 'New Patient'}
            </h3>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--success)', backgroundColor: 'var(--success-bg)', padding: '4px 10px', borderRadius: '8px' }}>
              Registered Patient
            </span>
          </div>

          {/* Navigation vertical list */}
          <div className="glass-panel" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button
              onClick={() => setActiveTab('personal')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: activeTab === 'personal' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'personal' ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: '600',
                textAlign: 'left',
                width: '100%',
                fontSize: '14px',
                transition: 'var(--transition-fast)'
              }}
            >
              <User size={16} />
              <span>Personal Info</span>
            </button>

            <button
              onClick={() => setActiveTab('medical')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: activeTab === 'medical' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'medical' ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: '600',
                textAlign: 'left',
                width: '100%',
                fontSize: '14px',
                transition: 'var(--transition-fast)'
              }}
            >
              <FileText size={16} />
              <span>Medical History</span>
            </button>
          </div>
        </div>

        {/* Right Section: Form Contents */}
        <div className="glass-panel" style={{ padding: '36px' }}>
          <form onSubmit={handleSave} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {activeTab === 'personal' && (
              <div>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: 'var(--text-h)', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  Personal Information
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={14} /> Full Name
                    </label>
                    <input type="text" name="fullName" value={profileData.fullName} onChange={handleChange} required />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Mail size={14} /> Email Address
                    </label>
                    <input type="email" name="email" value={profileData.email} onChange={handleChange} required />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} /> Phone Number
                    </label>
                    <input type="tel" name="phone" value={profileData.phone} onChange={handleChange} placeholder="00000 00000" />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} /> Location State
                    </label>
                    <select name="location" value={profileData.location} onChange={handleChange} style={{ padding: '10px' }}>
                      <option value="">Select state...</option>
                      {STATES_OF_INDIA.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Scale size={14} /> Body Weight
                    </label>
                    <select name="weight" value={profileData.weight} onChange={handleChange} style={{ padding: '10px' }}>
                      <option value="">Select weight...</option>
                      {WEIGHT_OPTIONS.map(w => <option key={w} value={`${w} kg`}>{w} kg</option>)}
                    </select>
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Heart size={14} /> Blood Group
                    </label>
                    <select name="bloodGroup" value={profileData.bloodGroup} onChange={handleChange} style={{ padding: '10px' }}>
                      <option value="">Select blood group...</option>
                      {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'medical' && (
              <div>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: 'var(--text-h)', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  Medical Record Summary
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Active Chronic Conditions</label>
                    <textarea name="medicalConditions" value={profileData.medicalConditions} onChange={handleChange} placeholder="e.g. Hypertension, Diabetes Type II..." style={{ height: '70px', resize: 'vertical' }}></textarea>
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Drug & Food Allergies</label>
                    <textarea name="allergies" value={profileData.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts..." style={{ height: '70px', resize: 'vertical' }}></textarea>
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Emergency Contact (Name & Phone)</label>
                    <input type="text" name="emergencyContact" value={profileData.emergencyContact} onChange={handleChange} placeholder="e.g. Jane Doe - (555) 0192" />
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '24px', marginTop: '10px' }}>
              <button 
                type="submit" 
                className="book-btn" 
                style={{ 
                  flex: 1, 
                  padding: '14px', 
                  fontWeight: '600', 
                  fontSize: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Save size={18} /> Save Settings
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
