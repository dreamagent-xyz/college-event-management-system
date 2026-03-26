import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Calendar, LogOut, LayoutDashboard, Users } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link 
            to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/'} 
            className="flex items-center space-x-2"
            data-testid="navbar-logo-link"
          >
            <Calendar className="h-6 w-6 text-[#002FA7]" />
            <span className="text-xl font-semibold text-foreground tracking-tight">EventHub</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                <Link
                  to="/events"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                  data-testid="navbar-events-link"
                >
                  Events
                </Link>
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                    data-testid="navbar-admin-link"
                  >
                    Admin Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                    data-testid="navbar-dashboard-link"
                  >
                    My Dashboard
                  </Link>
                )}
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
                  <span className="text-sm text-muted-foreground" data-testid="navbar-user-name">{user?.name}</span>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                    data-testid="navbar-logout-button"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                  data-testid="navbar-login-link"
                >
                  Login
                </Link>
                <Link to="/signup" data-testid="navbar-signup-link">
                  <Button className="bg-[#002FA7] text-white hover:bg-blue-800 transition-colors duration-200">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};