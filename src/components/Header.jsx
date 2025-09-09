import React from 'react';
import { Button, Typography } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/app.css';

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  const getPageTitle = () => {
    switch (pathname) {
      case '/dashboard': return 'Dashboard';
      case '/manage-users': return 'Manage Users';
      case '/manage-categories': return 'Manage Categories';
      case '/manage-products': return 'Manage Products';
      case '/billing': return 'Billing Page';
      default: return 'Saravana Supermarket';
    }
  };

  return (
    <div className="app-header">
      {isAuthenticated && pathname !== '/' ? (
        <Button className="black-button" onClick={() => navigate(-1)}>← Back</Button>

      ) : (
        <div style={{ width: 64 }} /> // Placeholder for spacing
      )}

      <Typography.Title level={1} className="header-title">
        {getPageTitle()}
      </Typography.Title>

      {isAuthenticated && pathname !== '/' ? (
        <Button className="black-button" onClick={logout}>Logout</Button>

      ) : (
        <div style={{ width: 64 }} />
      )}
    </div>
  );
}
