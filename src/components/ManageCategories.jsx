import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Tag } from 'antd';
import '../styles/app.css';

export default function ManageCategories() {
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

  const getNextCategoryId = () => {
    const lastId = parseInt(localStorage.getItem('categoryCounter') || '0', 10);
    const nextId = lastId + 1;
    localStorage.setItem('categoryCounter', nextId.toString());
    return `CAT${nextId.toString().padStart(3, '0')}`;
  };

  const showModal = () => {
    form.resetFields();
    setEditingIndex(null);
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const updated = [...categories];

      if (editingIndex !== null) {
        updated[editingIndex] = { ...updated[editingIndex], ...values };
        message.success("Category updated successfully");
      } else {
        const categoryId = getNextCategoryId();
        updated.push({ categoryId, published: false, ...values });
        message.success("Category added successfully");
      }

      setCategories(updated);
      saveToLocalStorage(updated);
      setIsModalVisible(false);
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

  const togglePublish = (index) => {
    const updated = [...categories];
    updated[index].published = !updated[index].published;
    setCategories(updated);
    saveToLocalStorage(updated);
    message.success(`Category ${updated[index].published ? 'published' : 'unpublished'}`);
  };

  const columns = [
    { title: 'Category ID', dataIndex: 'categoryId' },
    { title: 'Category Name', dataIndex: 'categoryName' },
    { title: 'Description', dataIndex: 'description' },
    {
      title: 'Status',
      render: (_, __, index) => (
        <Tag color={categories[index]?.published ? 'green' : 'red'}>
          {categories[index]?.published ? 'Published' : 'Unpublished'}
        </Tag>
      ),
    },
    {
      title: 'Publish Action',
      render: (_, __, index) => (
        <Button
          type={categories[index]?.published ? 'default' : 'primary'}
          onClick={() => togglePublish(index)}
        >
          {categories[index]?.published ? 'Unpublish' : 'Publish'}
        </Button>
      ),
    },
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
          <h2 style={{ textAlign: 'center', color: '#8B4513' }}>Manage Categories</h2>

          <Button type="primary" onClick={showModal} style={{ marginBottom: 20 }}>
            Add Category
          </Button>

          <Table
            columns={columns}
            dataSource={categories}
            rowKey="categoryId"
            bordered
          />

          <Modal
            title={editingIndex !== null ? 'Edit Category' : 'Add Category'}
            open={isModalVisible}
            onOk={handleOk}
            onCancel={() => setIsModalVisible(false)}
            okText={editingIndex !== null ? 'Update' : 'Add'}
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
