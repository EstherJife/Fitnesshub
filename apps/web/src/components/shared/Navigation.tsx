import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Dumbbell } from 'lucide-react';
import Button from './Button';

interface NavigationProps {
  isLoggedIn?: boolean;
  onLogout?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ isLoggedIn = false, onLogout }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path ? 'active' : '';

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    // Default logout behavior - you can customize this
    window.location.href = '/';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <Dumbbell className="logo-icon" />
        <span>FitnessHub</span>
      </Link>

      {isLoggedIn ? (
        <div className="nav-links">
          <Link to="/dashboard" className={isActive('/dashboard')}>
            Dashboard
          </Link>
          <Link to="/workouts" className={isActive('/workouts')}>
            Workouts
          </Link>
          <Link to="/mealplan" className={isActive('/mealplan')}>
            Meal Plan
          </Link>
          <span onClick={handleLogout} style={{ cursor: 'pointer' }}>
            Logout
          </span>
        </div>
      ) : (
        <>
          <div className="nav-links">
            <Link to="/workouts">Workouts</Link>
            <Link to="/mealplan">Meal Plan</Link>
          </div>
          <div className="nav-buttons">
            <Link to="/signup" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="default">
                SignUp
              </Button>
            </Link>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" size="default">
                Login
              </Button>
            </Link>
          </div>
        </>
      )}
    </nav>
  );
};

export default Navigation;
