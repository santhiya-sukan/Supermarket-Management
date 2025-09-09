import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, Select, Card, message } from 'antd';
import { useAuth } from '../context/AuthContext';
import '../styles/app.css';

const { Option } = Select;

export default function Login() {
  const [form] = Form.useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = ({ username, password, role }) => {
    if (role === 'admin') {
      // ✅ Hardcoded admin login
      if (username === 'admin1' && password === 'admin1234') {
        const adminUser = {
          name: 'admin1',
          userId: 'admin1234',
          role: 'admin'
        };
        login(adminUser); // ✅ Store full user object
        message.success('Logged in as Admin');
        navigate('/dashboard');
        return;
      } else {
        message.error('Invalid admin credentials');
        return;
      }
    }

    // ✅ User login: match name + userId from localStorage 'users'
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const matchedUser = users.find(
      (user) =>
        user.name === username &&
        user.userId === password &&
        user.role.toLowerCase() === role.toLowerCase()
    );

    if (matchedUser) {
      login(matchedUser); // ✅ Save full matched user object
      message.success('Logged in as User');
      navigate('/user-dashboard');
    } else {
      message.error('Invalid user credentials');
    }
  };

  return (
    <div className="login-background">
      <Card title="Login" className="login-card">
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, message: 'Please enter your username (name)' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password (User ID)' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="role"
            label="Login as"
            rules={[{ required: true, message: 'Please select your role' }]}
          >
            <Select placeholder="Select role">
              <Option value="admin">Admin</Option>
              <Option value="user">User</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button htmlType="submit" className="wood-button" block>
              Login
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
