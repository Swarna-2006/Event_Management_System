import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import logo from '/public/logo.jpg';
import {
  Calendar,
  BarChart3,
  Users,
  Handshake,
  Calculator,
  UserCircle,
  Star,
  FileCheck2,
  Menu,
  X
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { icon: Calendar, label: 'Create Event', path: '/dashboard' },
    { icon: Users, label: 'Collaboration', path: '/collaboration' },
    { icon: Calculator, label: 'Budget', path: '/budget' },
    { icon: Handshake, label: 'Sponsors', path: '/sponsors' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: Star, label: 'Evaluation', path: '/evaluation' },
  ];

  const NavButtons = ({ isMobile = false }) => (
    <>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Button
            key={item.path}
            variant={isActive ? 'default' : 'ghost'}
            size={isMobile ? 'default' : 'sm'}
            onClick={() => {
              navigate(item.path);
              if (isMobile) setMenuOpen(false);
            }}
            className={`flex items-center gap-2 ${isMobile ? 'w-full justify-start text-lg py-3' : ''}`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Button>
        );
      })}
    </>
  );

  return (
    <nav className="bg-background border-b border-border relative">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <img src={logo} alt="PEC EMS Logo" className="h-12 w-auto" />
            <span className="font-bold text-foreground whitespace-nowrap text-sm sm:text-base md:text-lg lg:text-xl">
              Event Management System
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-1">
            <NavButtons />
          </div>

          {/* Profile Button & Hamburger */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2"
            >
              <UserCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </Button>
            {/* Hamburger for small screens */}
            <button
              className="lg:hidden p-2 rounded-md hover:bg-muted"
              onClick={() => setMenuOpen(true)}
              title="Open menu"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Overlay Menu */}
      {menuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-background w-64 h-full shadow-lg p-4 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold">Menu</h2>
              <button
                onClick={() => setMenuOpen(false)}
                title="Close menu"
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <NavButtons isMobile />
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
