import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Zap, LayoutDashboard, User, Users, LogOut } from 'lucide-react';
import useMeetingStore from '../../store/meetingStore';
import Button from '../UI/Button';

const Header = () => {
  const { userRole, logout } = useMeetingStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/'); // Redirect to auth page after logout
  };
  
  const navLinkClasses = "flex items-center gap-2 text-sm font-medium text-brand-secondary hover:text-brand-light transition-colors";
  const activeNavLinkClasses = "text-brand-light";

  return (
    <header className="bg-brand-dark-highlight/80 backdrop-blur-lg border-b border-white/5 px-6 h-20 flex justify-between items-center text-white sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <NavLink to="/lobby" className="flex items-center gap-2 text-xl font-bold tracking-tight text-brand-primary hover:text-brand-primary-light transition-colors">
          <Zap size={28} />
          SprintNexus
        </NavLink>
      </div>

      <nav className="flex items-center gap-8">
        <NavLink to="/lobby" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
          Lobby
        </NavLink>
        <NavLink to="/sprint-dashboard" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
          <LayoutDashboard size={16} />
          Sprints
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
          <User size={16} />
          Perfil
        </NavLink>
        {userRole === 'admin' && (
          <NavLink to="/users" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
            <Users size={16} />
            Usuários
          </NavLink>
        )}
        <Button onClick={handleLogout} variant="secondary" size="sm" className="flex items-center gap-2">
          <LogOut size={16} /> Sair
        </Button>
      </nav>
    </header>
  );
};

export default Header;

