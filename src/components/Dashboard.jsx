import React from 'react';
import { Button, Typography, Space, Card } from 'antd';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard">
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
        Welcome, {user.username} ({user.role})
      </Typography.Title>

      <Card
        style={{
          maxWidth: 600,
          margin: '20px auto',
          textAlign: 'center',
          padding: '40px',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '12px',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Button className="wood-button" size="large" block onClick={() => navigate('/manage-users')}>
            Manage Users
          </Button>
          <Button className="wood-button" size="large" block onClick={() => navigate('/manage-categories')}>
            Manage Categories
          </Button>
          <Button className="wood-button" size="large" block onClick={() => navigate('/manage-products')}>
            Manage Products
          </Button>
          <Button className="wood-button" size="large" block onClick={() => navigate('/billing')}>
            Billing Page
          </Button>
          <Button className="wood-button" size="large" block onClick={() => navigate('/view-sales')}>
            View Sales
          </Button>
          <Button className="wood-button" size="large" block onClick={() => navigate('/order-history')}>
           Order History
           </Button>

          
        </Space>
      </Card>
    </div>
  );
}
