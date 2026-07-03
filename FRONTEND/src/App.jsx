import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Providers
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layout Wrap
import LayoutWrapper from './components/LayoutWrapper';
import PageTransition from './components/PageTransition';
import { ScreenLoader } from './components/Loader';

// Lazy Loaded Pages
const WelcomeScreen = lazy(() => import('./pages/WelcomeScreen.jsx'));
const PatientHomeScreen = lazy(() => import('./pages/PatientHomeScreen.jsx'));
const DoctorDetailScreen = lazy(() => import('./pages/DoctorDetailScreen.jsx'));
const DashboardScreens = lazy(() => import('./pages/DashboardScreens.jsx'));
const DoctorHomeScreen = lazy(() => import('./pages/DoctorHomeScreen.jsx')); 
const RegisterScreen = lazy(() => import('./pages/RegisterScreen.jsx')); 
const LoginScreen = lazy(() => import('./pages/LoginScreen.jsx')); 
const PatientProfileScreen = lazy(() => import('./pages/PatientProfileScreen.jsx')); 
const DoctorProfileScreen = lazy(() => import('./pages/DoctorProfileScreen.jsx')); 

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Landing Page */}
        <Route path="/" element={<PageTransition><WelcomeScreen /></PageTransition>} /> 
        
        {/* Auth Routes */}
        <Route path="/register" element={<PageTransition><RegisterScreen /></PageTransition>} />
        <Route path="/login" element={<PageTransition><LoginScreen /></PageTransition>} />
        
        {/* Patient Routes */}
        <Route path="/home" element={<PageTransition><PatientHomeScreen /></PageTransition>} />
        <Route path="/doctor/:id" element={<PageTransition><DoctorDetailScreen /></PageTransition>} />
        <Route path="/dashboard" element={<PageTransition><DashboardScreens /></PageTransition>} />
        <Route path="/profile" element={<PageTransition><PatientProfileScreen /></PageTransition>} /> 
        
        {/* Doctor Routes */}
        <Route path="/doctor-dashboard" element={<PageTransition><DoctorHomeScreen /></PageTransition>} /> 
        <Route path="/doctor-profile" element={<PageTransition><DoctorProfileScreen /></PageTransition>} /> 
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <LayoutWrapper>
            <Suspense fallback={<ScreenLoader />}>
              <AnimatedRoutes />
            </Suspense>
          </LayoutWrapper>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;