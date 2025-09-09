import React from 'react';
import { Button, Card, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  return (
    <div className="dashboard" style={{ padding: '40px 20px' }}>
      <Typography.Title
        level={2}
        style={{
          textAlign: 'center',
          color: '#8B4513',
          fontSize: '36px',
          fontWeight: 'bold',
          marginBottom: '40px',
        }}
      >
        Welcome, {user?.username} ({user?.role})
      </Typography.Title>

      <Card
        style={{
          maxWidth: 600,
          margin: '0 auto',
          padding: 40,
          borderRadius: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Button className="wood-button" block onClick={() => navigate('/billing')}>
            Billing
          </Button>
          <Button className="wood-button" block onClick={() => navigate('/manage-products')}>
            Manage Products
          </Button>
          <Button className="wood-button" block onClick={() => navigate('/manage-categories')}>
            Manage Categories
          </Button>
        </Space>
      </Card>
    </div>
  );
}
