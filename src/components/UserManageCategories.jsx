import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message } from 'antd';
import '../styles/app.css';

export default function UserManageCategories() {
  const [categories, setCategories] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('categories')) || [];
    setCategories(stored);
  }, []);

  const saveToLocalStorage = (data) => {
    localStorage.setItem('categories', JSON.stringify(data));
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const updated = [...categories];
      if (editingIndex !== null) {
        updated[editingIndex] = { ...updated[editingIndex], ...values };
        setCategories(updated);
        saveToLocalStorage(updated);
        message.success("Category updated successfully");
        setIsModalVisible(false);
      }
    });
  };

  const handleEdit = (record, index) => {
    form.setFieldsValue(record);
    setEditingIndex(index);
    setIsModalVisible(true);
  };

  const handleDelete = (index) => {
    const updated = [...categories];
    updated.splice(index, 1);
    setCategories(updated);
    saveToLocalStorage(updated);
    message.success("Category deleted");
  };

  const columns = [
    { title: 'Category ID', dataIndex: 'categoryId' },
    { title: 'Category Name', dataIndex: 'categoryName' },
    { title: 'Description', dataIndex: 'description' },
    {
      title: 'Actions',
      render: (_, record, index) => (
        <>
          <Button type="link" onClick={() => handleEdit(record, index)}>Edit</Button>
          <Button type="link" danger onClick={() => handleDelete(index)}>Delete</Button>
        </>
      ),
    },
  ];

  return (
    <div className="category-bg">
      <div className="category-page">
        <div className="category-content">
          <h2 style={{ textAlign: 'center', color: '#8B4513' }}>User Manage Categories</h2>

          {/* Removed Add Category Button */}

          <Table
            columns={columns}
            dataSource={categories}
            rowKey="categoryId"
            bordered
          />

          <Modal
            title="Edit Category"
            open={isModalVisible}
            onOk={handleOk}
            onCancel={() => setIsModalVisible(false)}
            okText="Update"
          >
            <Form form={form} layout="vertical">
              <Form.Item
                name="categoryName"
                label="Category Name"
                rules={[{ required: true, message: 'Please enter a category name' }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="description"
                label="Category Description"
                rules={[{ required: true, message: 'Please enter a description' }]}
              >
                <Input.TextArea rows={3} />
              </Form.Item>
            </Form>
          </Modal>
        </div>
      </div>
    </div>
  );
}
