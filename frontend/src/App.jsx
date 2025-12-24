import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Lobby from './pages/Lobby';
import Room from './pages/Room';
import Auth from './pages/Auth';
import SprintDashboard from './pages/SprintDashboard';
import CeremonyDashboard from './pages/CeremonyDashboard';
import Profile from './pages/Profile';
import UserManagement from './pages/UserManagement';
import Header from './components/Layout/Header';
import './index.css';
import useMeetingStore from './store/meetingStore.jsx';
import { Loader2 } from 'lucide-react';

const ProtectedLayout = () => {
  const { token, isAuthLoading } = useMeetingStore();

  if (isAuthLoading) {
    // Show a loading spinner or a blank page while we check the auth state.
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#121417]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/" replace />; // Redirect to root (Auth) if not authenticated
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#121417]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default function App() {
  const { setAuthLoading } = useMeetingStore();

  useEffect(() => {
    // On initial load, we immediately signal that the auth state has been hydrated from localStorage.s
    setAuthLoading(false);
  }, [setAuthLoading]);

  return (
    <Router>
      <Toaster />
      <Routes>
        <Route path="/" element={<Auth />} /> {/* Auth is the default entry */}
        <Route element={<ProtectedLayout />}>
          <Route path="/lobby" element={<Lobby />} />
          <Route path="/room/:roomId" element={<Room />} />
          <Route path="/sprint-dashboard" element={<SprintDashboard />} />
          <Route path="/sprint/:sprintId/ceremonies" element={<CeremonyDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users" element={<UserManagement />} />
        </Route>
      </Routes>
    </Router>
  );
}
