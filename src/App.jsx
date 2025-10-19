
    import React from 'react';
    import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
    import { AnimatePresence } from 'framer-motion';
    import LoginPage from '@/pages/LoginPage';
    import SelectionPage from '@/pages/SelectionPage';
    import TrackingPage from '@/pages/TrackingPage';
    import AdminPage from '@/pages/AdminPage';
    import SettingsPage from '@/pages/SettingsPage';
    import { useAuth } from '@/contexts/AuthContext';
    import { motion } from 'framer-motion';

    const ProtectedRoute = ({ children, adminOnly = false }) => {
      const { user, loading } = useAuth();
      const location = useLocation();

      if (loading) {
        return (
          <div className="flex h-screen w-screen items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full"
            />
          </div>
        );
      }

      if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
      }
      
      if(adminOnly && user?.role !== 'admin'){
        return <Navigate to="/select" replace />;
      }

      return children;
    };

    function App() {
      const location = useLocation();
      const { user, loading } = useAuth();

      return (
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/login" element={!user && !loading ? <LoginPage /> : <Navigate to="/select" />} />
            <Route path="/select" element={<ProtectedRoute><SelectionPage /></ProtectedRoute>} />
            <Route path="/track/:type/:subtype" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute adminOnly={true}><SettingsPage /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to={!user && !loading ? "/login" : "/select"} />} />
          </Routes>
        </AnimatePresence>
      );
    }

    export default App;
  