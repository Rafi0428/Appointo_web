import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Calendar, Users, DollarSign, Star, ClipboardCheck, XCircle, Bell, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DoctorHomeScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const currentDoctor = user || {};
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Statistics summaries (optimized with useMemo)
  const totalEarnings = useMemo(() => {
    return appointments.filter(a => a.status === 'Confirmed').length * parseInt(currentDoctor.consultationFee || '50');
  }, [appointments, currentDoctor.consultationFee]);

  const patientCount = useMemo(() => {
    return new Set(appointments.map(a => a.patientId)).size;
  }, [appointments]);

  useEffect(() => {
    loadAppointments();
  }, [currentDoctor._id, currentDoctor.fullName]);


  const loadAppointments = () => {
    const allAppointments = JSON.parse(localStorage.getItem('global_appointments')) || [];
    const myAppointments = allAppointments.filter(
      appt => appt.doctorId === currentDoctor._id || appt.doctorName === currentDoctor.fullName
    );
    setAppointments(myAppointments);
    setIsLoading(false);
  };

  const handleStatusChange = (indexToUpdate, newStatus) => {
    let allAppointments = JSON.parse(localStorage.getItem('global_appointments')) || [];
    const targetAppt = appointments[indexToUpdate];
    
    allAppointments = allAppointments.map(appt => {
      if (appt.patientId === targetAppt.patientId && appt.date === targetAppt.date && appt.time === targetAppt.time) {
        return { ...appt, status: newStatus };
      }
      return appt;
    });

    localStorage.setItem('global_appointments', JSON.stringify(allAppointments));
    loadAppointments(); // Refresh UI
    showToast(`Appointment status updated to ${newStatus}.`, isNaN(newStatus) && newStatus === 'Confirmed' ? 'success' : 'info');
  };

  return (
    <div style={{ maxWidth: '950px', margin: '0 auto' }}>
      
      {/* Welcome header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: '800' }}>Clinical Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14.5px' }}>
            Welcome back, Dr. {currentDoctor.fullName || 'Doctor'}. Here is your schedule overview.
          </p>
        </div>
      </div>

      {/* Doctor Stats Dashboard */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px', 
          marginBottom: '36px' 
        }}
      >
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calendar size={22} />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Appointments</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{appointments.length}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--success-bg)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={22} />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Patients</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{patientCount}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--warning-bg)', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Earnings (UI Only)</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>${totalEarnings}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Star size={22} fill="currentColor" />
          </div>
          <div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block' }}>Average Rating</span>
            <strong style={{ fontSize: '20px', color: 'var(--text-h)' }}>{currentDoctor.rating || '4.8'}</strong>
          </div>
        </div>
      </div>

      {/* Main Grid: Bookings vs Notifications */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px' }} className="details-grid">
        
        {/* Bookings List */}
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '20px', color: 'var(--text-h)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
            Patient Bookings
          </h3>

          {isLoading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}>Loading scheduled slots...</div>
          ) : appointments.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {appointments.map((appt, index) => {
                const isConfirmed = appt.status === 'Confirmed';
                const isCancelled = appt.status === 'Cancelled';
                
                return (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    className="glass-panel" 
                    style={{ 
                      padding: '24px', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center' 
                    }}
                  >
                    <div>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '16.5px', fontWeight: '700', color: 'var(--text-h)' }}>
                        Patient: {appt.patientName}
                      </h4>
                      <p style={{ margin: 0, color: 'var(--primary)', fontWeight: '600', fontSize: '13.5px' }}>
                        📅 {appt.date} at {appt.time}
                      </p>
                      <p style={{ margin: '6px 0 0 0', color: 'var(--text-muted)', fontSize: '13px' }}>
                        Reason: {appt.reason || 'General Consultation'}
                      </p>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                      <span style={{ 
                        padding: '6px 14px', 
                        borderRadius: '30px', 
                        fontSize: '12px', 
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        backgroundColor: isConfirmed ? 'var(--success-bg)' : isCancelled ? 'var(--danger-bg)' : 'var(--warning-bg)',
                        color: isConfirmed ? 'var(--success-text)' : isCancelled ? 'var(--danger-text)' : 'var(--warning-text)',
                        border: `1px solid ${isConfirmed ? 'rgba(0,200,0,0.1)' : isCancelled ? 'rgba(200,0,0,0.1)' : 'rgba(200,150,0,0.1)'}`
                      }}>
                        {appt.status || 'Pending'}
                      </span>

                      {!isConfirmed && !isCancelled && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            onClick={() => handleStatusChange(index, 'Confirmed')}
                            style={{ 
                              padding: '8px 14px', 
                              borderRadius: '8px', 
                              border: 'none', 
                              backgroundColor: 'var(--success)', 
                              color: 'white', 
                              cursor: 'pointer', 
                              fontSize: '13px',
                              fontWeight: '600',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <ClipboardCheck size={14} /> Confirm
                          </button>
                          <button 
                            onClick={() => handleStatusChange(index, 'Cancelled')}
                            style={{ 
                              padding: '8px 14px', 
                              borderRadius: '8px', 
                              border: 'none', 
                              backgroundColor: 'var(--danger)', 
                              color: 'white', 
                              cursor: 'pointer', 
                              fontSize: '13px',
                              fontWeight: '600',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-h)' }}>No Bookings Yet</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', margin: 0 }}>
                When patients book consultation slots with you, they will appear here instantly.
              </p>
            </div>
          )}
        </div>

        {/* Right Section: Notifications Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text-h)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="var(--primary)" /> Clinic Notifications
            </h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px', marginBottom: '2px' }}>Today</span>
                <span style={{ color: 'var(--text-h)', fontWeight: '500' }}>Hospital server maintenance is scheduled at 11:00 PM EST.</span>
              </div>
              
              <div style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px', marginBottom: '2px' }}>Yesterday</span>
                <span style={{ color: 'var(--text-h)', fontWeight: '500' }}>Patient Md Rafi Ahmed booked a slot on {appointments[0]?.date || 'Monday'}.</span>
              </div>
            </div>
          </div>
          
          {/* Quick Schedule check link */}
          <button 
            onClick={() => navigate('/doctor-profile')}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: 'var(--primary)',
              color: 'white',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: 'var(--shadow)',
              fontSize: '14px',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--primary)'}
          >
            <span>Edit Consulting Slots</span>
            <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
