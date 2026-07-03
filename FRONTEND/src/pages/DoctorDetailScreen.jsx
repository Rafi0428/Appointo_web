import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Star, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Clock, 
  Phone, 
  GraduationCap, 
  Languages, 
  BadgeCheck, 
  Coins 
} from 'lucide-react';

export default function DoctorDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  
  const [doctor, setDoctor] = useState(null);

  // Booking Form States
  const [date, setDate] = useState('');
  const [hour, setHour] = useState('09');
  const [minute, setMinute] = useState('00');
  const [ampm, setAmPm] = useState('AM');
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const allUsers = JSON.parse(localStorage.getItem('all_users')) || [];
    const foundDoctor = allUsers.find(u => u._id === id);
    setDoctor(foundDoctor);
  }, [id]);

  const handleBook = (e) => {
    e.preventDefault();
    if (!date) return showToast("Please select a valid date!", "warning");
    
    if (!user) return showToast("You must be logged in as a patient to book an appointment.", "error");

    setIsBooking(true);
    const formattedTime = `${hour}:${minute} ${ampm}`;

    setTimeout(() => {
      const newAppointment = {
        patientName: user.fullName,
        patientId: user._id,
        doctorName: doctor.fullName,
        doctorId: doctor._id,
        date: date,
        time: formattedTime,
        status: 'Pending',
        reason: 'General Consultation'
      };

      const appointments = JSON.parse(localStorage.getItem('global_appointments')) || [];
      appointments.push(newAppointment);
      localStorage.setItem('global_appointments', JSON.stringify(appointments));

      showToast(`Appointment scheduled with ${doctor.fullName} for ${date} at ${formattedTime}!`, "success");
      setIsBooking(false);
      navigate('/dashboard'); // Direct to appointments list
    }, 600);
  };

  if (!doctor) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>
        Loading Doctor Details...
      </div>
    );
  }

  // Cover image/banner background color based on name length
  const bannerColor = `hsl(${(doctor.fullName.length * 15) % 360}, 65%, 45%)`;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      {/* Back navigation */}
      <button 
        onClick={() => navigate(-1)} 
        style={{ 
          background: 'none', 
          border: 'none', 
          color: 'var(--primary)', 
          cursor: 'pointer', 
          marginBottom: '24px', 
          fontSize: '15px', 
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <ArrowLeft size={16} /> Back to Doctor Directory
      </button>

      {/* Main Details Wrapper */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }} className="details-grid">
        {/* Left Section: Doctor Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Header Card */}
          <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
            {/* Cover Banner */}
            <div style={{ height: '140px', background: `linear-gradient(135deg, ${bannerColor} 0%, var(--primary) 100%)` }} />
            
            <div style={{ padding: '30px', position: 'relative', marginTop: '-50px' }}>
              {/* Circular Avatar */}
              <div 
                style={{
                  width: '96px',
                  height: '96px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  border: '4px solid var(--bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)',
                  fontSize: '36px',
                  fontWeight: '700',
                  boxShadow: 'var(--shadow)',
                  marginBottom: '16px'
                }}
              >
                {doctor.fullName.charAt(0).toUpperCase()}
              </div>

              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800' }}>{doctor.fullName}</h1>
                <BadgeCheck size={22} color="var(--primary)" fill="var(--primary-light)" />
              </div>

              <p style={{ color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '14px', letterSpacing: '1px', marginTop: '6px', marginBottom: '20px' }}>
                {doctor.specialty || 'General Practitioner'}
              </p>

              {/* Badges row */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ backgroundColor: 'var(--warning-bg)', padding: '6px 12px', borderRadius: '10px', color: 'var(--warning-text)', fontWeight: '700', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={14} fill="currentColor" /> {doctor.rating || '4.8'} Rating
                </span>
                <span style={{ backgroundColor: 'var(--primary-light)', padding: '6px 12px', borderRadius: '10px', color: 'var(--primary)', fontWeight: '700', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Briefcase size={14} /> {doctor.experience || '5'} yrs Exp
                </span>
                <span style={{ backgroundColor: 'var(--success-bg)', padding: '6px 12px', borderRadius: '10px', color: 'var(--success-text)', fontWeight: '700', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Coins size={14} /> ${doctor.consultationFee || '50'} Consultation Fee
                </span>
              </div>
            </div>
          </div>

          {/* Bio & Details panel */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--text-h)' }}>Biography</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', margin: '0 0 24px 0', fontSize: '15px' }}>
              {doctor.bio || `${doctor.fullName} is an esteemed ${doctor.specialty || 'specialist'} committed to patient health. Providing individualized diagnosis, preventive medical checkups, and outpatient clinical evaluations.`}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 6px 0' }}>
                  <GraduationCap size={16} /> Qualification
                </h4>
                <p style={{ fontWeight: '600', color: 'var(--text-h)', margin: 0, fontSize: '14.5px' }}>
                  MBBS, MD ({doctor.specialty || 'General Medicine'})
                </p>
              </div>

              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 6px 0' }}>
                  <Languages size={16} /> Languages
                </h4>
                <p style={{ fontWeight: '600', color: 'var(--text-h)', margin: 0, fontSize: '14.5px' }}>
                  English, Spanish, Hindi
                </p>
              </div>
            </div>
          </div>

          {/* Location details */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyCenter: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <MapPin size={24} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', color: 'var(--text-h)' }}>Clinic Location</h4>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
                {doctor.hospital || 'MedPulse Central Hospital, Block C, Suite 404'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Section: Slot Booking Form */}
        <div style={{ position: 'sticky', top: '94px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Scheduling Card */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ textAlign: 'center', fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text-h)' }}>
              Schedule Slot
            </h3>
            
            <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} /> Appointment Date
                </label>
                <input 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  required 
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> Consultation Time
                </label>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {/* Hour */}
                  <select 
                    value={hour} 
                    onChange={(e) => setHour(e.target.value)} 
                    style={{ flex: 1, padding: '10px' }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                      <option key={h} value={h.toString().padStart(2, '0')}>{h.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                  <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-h)' }}>:</span>
                  {/* Minute */}
                  <select 
                    value={minute} 
                    onChange={(e) => setMinute(e.target.value)} 
                    style={{ flex: 1, padding: '10px' }}
                  >
                    {['00', '15', '30', '45'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  {/* AM/PM */}
                  <select 
                    value={ampm} 
                    onChange={(e) => setAmPm(e.target.value)} 
                    style={{ flex: 1, padding: '10px', backgroundColor: 'var(--border)', fontWeight: '700' }}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Workdays:</span>
                  <span style={{ fontWeight: '600', color: 'var(--text-h)' }}>{doctor.workingDays || 'Mon - Fri'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Hours:</span>
                  <span style={{ fontWeight: '600', color: 'var(--text-h)' }}>{doctor.workingHours || '09:00 AM – 05:00 PM'}</span>
                </div>
              </div>

              <button 
                type="submit" 
                className="book-btn" 
                disabled={isBooking}
                style={{ 
                  width: '100%', 
                  padding: '14px', 
                  fontSize: '15px', 
                  fontWeight: '600', 
                  boxShadow: 'var(--shadow)',
                  opacity: isBooking ? 0.7 : 1,
                  cursor: isBooking ? 'not-allowed' : 'pointer'
                }}
              >
                {isBooking ? 'Scheduling...' : 'Confirm Appointment'}
              </button>
            </form>
          </div>

          {/* Quick contact */}
          <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Phone size={18} color="var(--primary)" />
            <div style={{ fontSize: '13.5px' }}>
              <span style={{ color: 'var(--text-muted)', display: 'block' }}>Emergency Contact</span>
              <strong style={{ color: 'var(--text-h)' }}>+1 (555) 019-2834</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
