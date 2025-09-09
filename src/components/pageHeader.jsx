import React from 'react';
import { Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PageHeader() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <Space style={{ marginBottom: '20px' }}>
      <Button onClick={() => navigate(-1)}>&larr; Back</Button>
      <Button danger onClick={logout}>Logout</Button>
    </Space>
  );
}
