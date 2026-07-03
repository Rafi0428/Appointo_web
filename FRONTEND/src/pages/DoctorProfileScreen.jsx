import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Save, X, Settings, Calendar, Clock, Stethoscope, Briefcase, MapPin, User } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '../components/Input';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DoctorProfileScreen() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const currentDoctor = user || {};

  // Standard Profile Text Fields
  const [profileData, setProfileData] = useState({
    fullName: currentDoctor.fullName || '',
    specialty: currentDoctor.specialty || '',
    hospital: currentDoctor.hospital || '',
    experience: currentDoctor.experience || '',
    bio: currentDoctor.bio || '',
    consultationFee: currentDoctor.consultationFee || '50'
  });

  // Scheduling States
  const [selectedDays, setSelectedDays] = useState(
    currentDoctor.workingDays ? currentDoctor.workingDays.split(', ') : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  );

  const [startHour, setStartHour] = useState('09');
  const [startMinute, setStartMinute] = useState('00');
  const [startAmPm, setStartAmPm] = useState('AM');

  const [endHour, setEndHour] = useState('05');
  const [endMinute, setEndMinute] = useState('00');
  const [endAmPm, setEndAmPm] = useState('PM');

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (selectedDays.length === 0) {
      return showToast("Please select at least one working day!", "warning");
    }
    
    const formattedDays = selectedDays.join(', ');
    const formattedHours = `${startHour}:${startMinute} ${startAmPm} - ${endHour}:${endMinute} ${endAmPm}`;

    const updatedDoctor = { 
      ...currentDoctor, 
      ...profileData,
      workingDays: formattedDays,
      workingHours: formattedHours
    };
    
    // Save to sessions
    localStorage.setItem('user', JSON.stringify(updatedDoctor));
    refreshUser(); // Reactively refresh context user details

    // Update global list
    let allUsers = JSON.parse(localStorage.getItem('all_users')) || [];
    allUsers = allUsers.map(u => 
      u._id === updatedDoctor._id ? updatedDoctor : u
    );
    localStorage.setItem('all_users', JSON.stringify(allUsers));

    showToast('Professional Schedule & Profile Updated Successfully!', 'success');
    navigate('/doctor-dashboard');
  };

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
        <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: '800' }}>Professional Profile</h1>
      </div>

      <div className="glass-panel" style={{ padding: '36px' }}>
        <form onSubmit={handleSave} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <div>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', fontSize: '1.15rem', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0' }}>
              <User size={18} color="var(--primary)" /> General Information
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <Input
                label="Full Name"
                type="text"
                name="fullName"
                value={profileData.fullName}
                onChange={handleChange}
                required
              />
              
              <Input
                label="Specialty"
                type="text"
                name="specialty"
                value={profileData.specialty}
                onChange={handleChange}
                required
              />

              <Input
                label="Hospital / Clinic Name"
                type="text"
                name="hospital"
                value={profileData.hospital}
                onChange={handleChange}
                placeholder="e.g. City Central Hospital"
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input
                  label="Experience (Yrs)"
                  type="number"
                  name="experience"
                  value={profileData.experience}
                  onChange={handleChange}
                  placeholder="e.g. 10"
                  required
                />
                <Input
                  label="Consultation Fee ($)"
                  type="number"
                  name="consultationFee"
                  value={profileData.consultationFee}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  required
                />
              </div>
            </div>
            
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '20px' }}>
              <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Biography</label>
              <textarea name="bio" value={profileData.bio} onChange={handleChange} style={{ height: '100px', resize: 'vertical' }} placeholder="Provide patients with a summary of your medical training, background, and expert care specialties..."></textarea>
            </div>
          </div>

          <div>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', fontSize: '1.15rem', color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0' }}>
              <Calendar size={18} color="var(--primary)" /> Availability Schedule
            </h3>
            
            {/* Day Selector */}
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Consultation Days</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {DAYS_OF_WEEK.map(day => {
                  const isSelected = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '30px',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'var(--transition-fast)',
                        backgroundColor: isSelected ? 'var(--primary)' : 'var(--border)',
                        color: isSelected ? 'white' : 'var(--text-muted)',
                        fontWeight: '700',
                        fontSize: '13.5px'
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--border)';
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Selector */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Consulting Start Time</label>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <select value={startHour} onChange={(e) => setStartHour(e.target.value)} style={{ flex: 1, padding: '10px' }}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                      <option key={h} value={h.toString().padStart(2, '0')}>{h.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                  <span style={{ fontSize: '18px', fontWeight: '700' }}>:</span>
                  <select value={startMinute} onChange={(e) => setStartMinute(e.target.value)} style={{ flex: 1, padding: '10px' }}>
                    {['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select value={startAmPm} onChange={(e) => setStartAmPm(e.target.value)} style={{ flex: 1, padding: '10px', backgroundColor: 'var(--border)', fontWeight: '700' }}>
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-h)' }}>Consulting End Time</label>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <select value={endHour} onChange={(e) => setEndHour(e.target.value)} style={{ flex: 1, padding: '10px' }}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                      <option key={h} value={h.toString().padStart(2, '0')}>{h.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                  <span style={{ fontSize: '18px', fontWeight: '700' }}>:</span>
                  <select value={endMinute} onChange={(e) => setEndMinute(e.target.value)} style={{ flex: 1, padding: '10px' }}>
                    {['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select value={endAmPm} onChange={(e) => setEndAmPm(e.target.value)} style={{ flex: 1, padding: '10px', backgroundColor: 'var(--border)', fontWeight: '700' }}>
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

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
            <button 
              type="button" 
              onClick={() => navigate('/doctor-dashboard')} 
              className="book-btn" 
              style={{ 
                flex: 1, 
                padding: '14px', 
                backgroundColor: 'var(--border)', 
                color: 'var(--text-h)', 
                fontWeight: '600', 
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <X size={18} /> Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
