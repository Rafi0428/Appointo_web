import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Star, MapPin, Clock, BadgeCheck, Stethoscope, ChevronRight, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { DoctorCardSkeleton } from '../components/Loader';

export default function PatientHomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [doctors, setDoctors] = useState([]);
  const [dynamicCategories, setDynamicCategories] = useState(['All']);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate loading for premium dashboard feel
    setTimeout(() => {
      const allUsers = JSON.parse(localStorage.getItem('all_users')) || [];
      const doctorList = allUsers.filter((user) => user.role === 'doctor');
      setDoctors(doctorList);

      const rawSpecialties = doctorList.map(doc => doc.specialty || 'General Physician');
      const formattedSpecialties = rawSpecialties.map(
        spec => spec.charAt(0).toUpperCase() + spec.slice(1).toLowerCase()
      );
      const uniqueCategories = ['All', ...new Set(formattedSpecialties)];
      setDynamicCategories(uniqueCategories);
      setIsLoading(false);
    }, 450);
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const spec = doctor.specialty || 'General Physician';
      const formattedSpec = spec.charAt(0).toUpperCase() + spec.slice(1).toLowerCase();

      const matchesSearch = doctor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            formattedSpec.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || formattedSpec === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [doctors, searchQuery, selectedCategory]);


  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, hsl(var(--primary-hue), 100%, 35%) 100%)',
          borderRadius: 'var(--radius)',
          padding: '40px',
          color: 'white',
          marginBottom: '32px',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '600px' }}>
          <h2 style={{ color: 'white', fontSize: '2rem', fontWeight: '800', marginBottom: '8px' }}>
            Find Your Specialist
          </h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '15px', margin: 0, lineHeight: '1.6' }}>
            Book appointments with vetted, top-tier medical specialists. Consult live schedules and secure your slot in seconds.
          </p>
        </div>
        
        {/* Background ambient light design */}
        <div 
          style={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
            top: '-50px',
            right: '-50px',
            zIndex: 1
          }}
        />
      </motion.div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '32px' }}>
        <span 
          style={{ 
            position: 'absolute', 
            left: '18px', 
            top: '16px', 
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <Search size={22} />
        </span>
        <input
          type="text"
          placeholder="Search doctor names or medical specialties..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-bar"
          style={{
            paddingLeft: '52px',
            paddingRight: '20px',
            height: '56px',
            borderRadius: '16px',
            fontSize: '16px',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow)',
            backgroundColor: 'var(--card-bg)',
            marginBottom: 0
          }}
        />
      </div>

      {/* Specialties/Categories Row */}
      <div 
        style={{ 
          display: 'flex', 
          gap: '10px', 
          overflowX: 'auto', 
          marginBottom: '32px', 
          paddingBottom: '8px',
          scrollSnapType: 'x mandatory'
        }}
      >
        {dynamicCategories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              className={`category-btn ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 20px',
                borderRadius: '30px',
                border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
                backgroundColor: isActive ? 'var(--primary)' : 'var(--card-bg)',
                color: isActive ? 'white' : 'var(--text-muted)',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'var(--transition-fast)',
                boxShadow: isActive ? 'none' : 'var(--shadow-sm)'
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.borderColor = 'var(--primary)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Doctor Cards Section */}
      <h3 style={{ fontSize: '1.25rem', color: 'var(--text-h)', marginBottom: '20px', fontWeight: '700' }}>
        Available Specialists ({filteredDoctors.length})
      </h3>

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1, 2, 3].map((n) => (
            <DoctorCardSkeleton key={n} />
          ))}
        </div>
      ) : filteredDoctors.length > 0 ? (
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', 
            gap: '24px' 
          }}
        >
          {filteredDoctors.map((doctor, index) => (
            <motion.div 
              key={doctor._id}
              onClick={() => navigate('/doctor/' + doctor._id)}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="glass-panel"
              style={{ 
                padding: '24px', 
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '240px',
                boxSizing: 'border-box'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <h3 className="doc-name" style={{ margin: 0, fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-h)' }}>
                      {doctor.fullName}
                    </h3>
                    <BadgeCheck size={18} color="var(--primary)" fill="var(--primary-light)" />
                  </div>
                  <span 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '4px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: 'var(--warning)',
                      backgroundColor: 'var(--warning-bg)',
                      padding: '4px 8px',
                      borderRadius: '8px'
                    }}
                  >
                    <Star size={14} fill="currentColor" />
                    {doctor.rating || '4.8'}
                  </span>
                </div>

                <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 12px 0', fontSize: '13px', fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <Stethoscope size={14} />
                  {doctor.specialty || 'General Physician'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} /> {doctor.hospital || 'MedPulse Central Clinic'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={14} /> {doctor.workingHours || '09:00 AM – 05:00 PM'}
                  </span>
                </div>
              </div>

              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '16px',
                  marginTop: '12px'
                }}
              >
                <span style={{ fontSize: '13.5px', fontWeight: '500', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  Fee: <strong style={{ color: 'var(--text-h)', marginLeft: '4px' }}>${doctor.consultationFee || '50'}</strong>
                </span>
                <span 
                  className="book-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    fontSize: '13.5px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  Book Slot <ChevronRight size={14} />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center', marginTop: '20px' }}>
          <p className="no-results" style={{ margin: 0, color: 'var(--text-muted)', fontSize: '15px' }}>
            No registered specialists found matching your search. Please register a doctor account or refine search terms!
          </p>
        </div>
      )}
    </div>
  );
}
