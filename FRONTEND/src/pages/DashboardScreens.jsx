import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, Compass, User, Heart, Activity, Clipboard } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardScreens() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [myBookings, setMyBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentUser = user || {};

  // Retrieve user health profile data if it exists
  const uniqueId = currentUser._id || currentUser.id || currentUser.email || 'guest';
  const profileKey = `profile_${uniqueId}`;
  const [healthProfile, setHealthProfile] = useState({
    weight: '--',
    bloodGroup: '--',
    location: '--'
  });

  useEffect(() => {
    // Load bookings
    const allAppointments = JSON.parse(localStorage.getItem('global_appointments')) || [];
    const filteredBookings = allAppointments.filter(
      appt => appt.patientId === currentUser._id || appt.patientName === currentUser.fullName
    );
    setMyBookings(filteredBookings);

    // Load health profile settings
    const savedProfile = localStorage.getItem(profileKey);
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setHealthProfile({
        weight: parsed.weight || '--',
        bloodGroup: parsed.bloodGroup || '--',
        location: parsed.location || '--'
      });
    }
    
    setTimeout(() => {
      setIsLoading(false);
    }, 400);
  }, [currentUser._id, currentUser.fullName, profileKey]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Welcome & Dashboard Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: '800' }}>Patient Portal</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14.5px' }}>
            Manage appointments, view medical summaries, and consult specialist slots.
          </p>
        </div>
      </div>

      {/* Health Vitals Summary Card */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px', 
          marginBottom: '32px' 
        }}
      >
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calendar size={22} />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Visits Booked</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{myBookings.length}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={22} fill="currentColor" />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Blood Type</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{healthProfile.bloodGroup}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--success-bg)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={22} />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Weight</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{healthProfile.weight}</strong>
          </div>
        </div>
      </div>

      {/* Core Grid: Left (List), Right (Quick Actions) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '30px' }} className="details-grid">
        
        {/* Left Section: Bookings List */}
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '20px', color: 'var(--text-h)' }}>
            Scheduled Consultations
          </h3>

          {isLoading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}>Loading scheduled slots...</div>
          ) : myBookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {myBookings.map((booking, index) => {
                const isConfirmed = booking.status === 'Confirmed';
                const isCancelled = booking.status === 'Cancelled';
                
                return (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    className="glass-panel" 
                    style={{ 
                      padding: '20px 24px', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center' 
                    }}
                  >
                    <div>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: '700' }}>
                        👨‍⚕️ {booking.doctorName}
                      </h4>
                      <p style={{ margin: 0, color: 'var(--primary)', fontWeight: '600', fontSize: '13.5px' }}>
                        📅 {booking.date} at {booking.time}
                      </p>
                      <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '13px' }}>
                        Reason: {booking.reason || 'General Consultation'}
                      </p>
                    </div>

                    <div>
                      <span 
                        style={{ 
                          padding: '6px 14px', 
                          borderRadius: '30px', 
                          fontSize: '12px', 
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          backgroundColor: isConfirmed ? 'var(--success-bg)' : isCancelled ? 'var(--danger-bg)' : 'var(--warning-bg)',
                          color: isConfirmed ? 'var(--success-text)' : isCancelled ? 'var(--danger-text)' : 'var(--warning-text)',
                          border: `1px solid ${isConfirmed ? 'rgba(0,200,0,0.1)' : isCancelled ? 'rgba(200,0,0,0.1)' : 'rgba(200,150,0,0.1)'}`
                        }}
                      >
                        {booking.status || 'Pending'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '50px 30px', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗓️</div>
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-h)' }}>No Bookings Yet</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
                You have no upcoming clinical appointments scheduled.
              </p>
              <button 
                onClick={() => navigate('/home')} 
                className="book-btn" 
                style={{ padding: '10px 20px', fontSize: '14px', fontWeight: '600' }}
              >
                Browse Specialist Doctors
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Sidebar Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Quick Actions Panel */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text-h)', fontWeight: '700' }}>
              Portal Quick Actions
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                onClick={() => navigate('/home')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  cursor: 'pointer',
                  color: 'var(--text-h)',
                  fontWeight: '600',
                  textAlign: 'left',
                  fontSize: '13.5px',
                  transition: 'var(--transition-fast)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-light)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg)'}
              >
                <Compass size={16} color="var(--primary)" />
                <span>Search New Doctors</span>
              </button>

              <button 
                onClick={() => navigate('/profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  cursor: 'pointer',
                  color: 'var(--text-h)',
                  fontWeight: '600',
                  textAlign: 'left',
                  fontSize: '13.5px',
                  transition: 'var(--transition-fast)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-light)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg)'}
              >
                <User size={16} color="var(--primary)" />
                <span>Edit Health Profile</span>
              </button>
            </div>
          </div>

          {/* Guidelines */}
          <div className="glass-panel" style={{ padding: '20px', backgroundColor: 'var(--primary-light)', border: '1px solid hsla(var(--primary-hue), 100%, 45%, 0.1)' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: 'var(--primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clipboard size={16} /> Clinical Notice
            </h4>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.5' }}>
              Ensure you arrive 10 minutes prior to your consultation slot. Bring recent medical reports and medication history.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
