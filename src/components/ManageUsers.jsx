import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import '../styles/app.css';

const { Option } = Select;

export default function ManageUser() {
  const [form] = Form.useForm();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Load users from localStorage on component mount
  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
    setUsers(storedUsers);
    setFilteredUsers(storedUsers);
  }, []);

  // Keep filtered list in sync with search term and user list
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm) ||
        user.phone.toLowerCase().includes(searchTerm) ||
        user.role.toLowerCase().includes(searchTerm)
      );
      setFilteredUsers(filtered);
    }
  }, [users, searchTerm]);

  const refreshUsers = () => {
    const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
    setUsers(storedUsers);
    setSearchTerm('');
  };

  const showModal = (record = null) => {
    setIsModalVisible(true);
    setEditingUser(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      let updatedUsers = [];

      if (editingUser) {
        // Edit existing user, keep same userId
        const updatedUser = { ...editingUser, ...values };
        updatedUsers = users.map(user =>
          user.userId === editingUser.userId ? updatedUser : user
        );
      } else {
        // Add new user with auto-generated userId
        const newUserId = `U${(users.length + 1).toString().padStart(3, '0')}`;
        const newUser = { ...values, userId: newUserId };
        updatedUsers = [...users, newUser];
      }

      localStorage.setItem('users', JSON.stringify(updatedUsers));
      setUsers(updatedUsers);
      setIsModalVisible(false);
      form.resetFields();
      setEditingUser(null);
    });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingUser(null);
  };

  const deleteUser = userId => {
    const updatedUsers = users.filter(user => user.userId !== userId);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
  };

  const handleSearch = e => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
  };

  const columns = [
    { title: 'User ID', dataIndex: 'userId', key: 'userId' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Gender', dataIndex: 'gender', key: 'gender' },
    { title: 'Date of Birth', dataIndex: 'dob', key: 'dob' },
    { title: 'Address', dataIndex: 'address', key: 'address' },
    { title: 'Role', dataIndex: 'role', key: 'role' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => showModal(record)}>Edit</Button>
          <Button type="link" danger onClick={() => deleteUser(record.userId)}>Delete</Button>
        </>
      ),
    },
  ];

  return (
    <div className="user-bg">
      <div>
        <h2>Manage Users</h2>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, marginRight: '10px', minWidth: '250px' }}>
            <Input
              placeholder="Search by name, phone, or role"
              value={searchTerm}
              onChange={handleSearch}
              prefix={<SearchOutlined />}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <Button type="primary" onClick={() => showModal()}>Add User</Button>
            <Button icon={<ReloadOutlined />} style={{ marginLeft: '10px' }} onClick={refreshUsers}>
              Refresh page
            </Button>
          </div>
        </div>

        <Table
          dataSource={filteredUsers}
          columns={columns}
          rowKey="userId"
          bordered
          className="custom-user-table"
        />

        <Modal
          title={editingUser ? 'Edit User' : 'Add User'}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={handleCancel}
          okText="Save"
        >
          <Form form={form} layout="vertical">
            {/* Show userId only when editing */}
            {editingUser && (
              <Form.Item name="userId" label="User ID">
                <Input disabled />
              </Form.Item>
            )}
            <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Please enter name' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="gender" label="Gender" rules={[{ required: true, message: 'Please select gender' }]}>
              <Select placeholder="Select gender">
                <Option value="Male">Male</Option>
                <Option value="Female">Female</Option>
                <Option value="Other">Other</Option>
              </Select>
            </Form.Item>
            <Form.Item name="dob" label="Date of Birth" rules={[{ required: true, message: 'Please enter date of birth' }]}>
              <Input type="date" />
            </Form.Item>
            <Form.Item name="address" label="Address" rules={[{ required: true, message: 'Please enter address' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="role" label="Role" rules={[{ required: true, message: 'Please select role' }]}>
              <Select placeholder="Select role">
                <Option value="Admin">Admin</Option>
                <Option value="User">User</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}
