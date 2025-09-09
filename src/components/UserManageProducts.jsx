import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, message } from 'antd';
import { SearchOutlined, DeleteOutlined } from '@ant-design/icons';

const { Option } = Select;

export default function UserManageProducts() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const storedProducts = JSON.parse(localStorage.getItem('products')) || [];
    const storedCategories = JSON.parse(localStorage.getItem('categories')) || [];
    setProducts(storedProducts);
    setFilteredProducts(storedProducts);
    setCategories(storedCategories);
  }, []);

  const openEditModal = (record) => {
    setEditingProduct(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      const newProduct = {
        ...editingProduct,
        ...values,
        productId: editingProduct?.productId || Date.now().toString(),
      };

      const updatedList = products.map(p =>
        p.productId === editingProduct.productId ? newProduct : p
      );

      setProducts(updatedList);
      setFilteredProducts(updatedList);
      localStorage.setItem('products', JSON.stringify(updatedList));
      message.success("Product updated successfully");
      setIsModalOpen(false);
    });
  };

  const handleDelete = (productId) => {
    const updated = products.filter(p => p.productId !== productId);
    setProducts(updated);
    setFilteredProducts(updated);
    localStorage.setItem('products', JSON.stringify(updated));
    message.success("Product deleted");
  };

  const handleSearch = (value) => {
    setSearchText(value);
    const filtered = products.filter(p =>
      p.productName.toLowerCase().includes(value.toLowerCase()) ||
      p.category.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  const columns = [
    { title: 'Product Name', dataIndex: 'productName', key: 'productName' },
    { title: 'Category', dataIndex: 'category', key: 'category' },
    { title: 'Capacity', dataIndex: 'capacity', key: 'capacity' },
    { title: 'Quantity', dataIndex: 'quantity', key: 'quantity' },
    { title: 'MRP Price', dataIndex: 'mrpPrice', key: 'mrpPrice' },
    { title: 'Discount (%)', dataIndex: 'discountPercent', key: 'discountPercent' },
    {
      title: 'Selling Price',
      dataIndex: 'discountPrice',
      key: 'discountPrice',
      render: (val, record) => `₹${val ?? record.sellingPrice}`
    },
    {
      title: 'Actions',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button onClick={() => openEditModal(record)}>Edit</Button>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.productId)}>
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <div
      style={{
        padding: 20,
        minHeight: '100vh',
        backgroundImage: `url('/images/pro.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <h2 style={{ color: 'white', textShadow: '1px 1px 2px black' }}>User Manage Products</h2>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Input
          placeholder="Search by Product Name or Category"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={e => handleSearch(e.target.value)}
          style={{ width: '60%' }}
        />
      </div>

      <Table
        dataSource={filteredProducts}
        rowKey="productId"
        columns={columns}
        pagination={{ pageSize: 6 }}
      />

      <Modal
        title="Edit Product"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText="Update"
      >
        <Form
          form={form}
          layout="vertical"
          onValuesChange={(changed, allValues) => {
            const { mrpPrice, discountPercent } = allValues;
            if (!isNaN(mrpPrice) && !isNaN(discountPercent)) {
              const discountPrice = parseFloat(
                (mrpPrice - (mrpPrice * discountPercent) / 100).toFixed(2)
              );
              form.setFieldsValue({ discountPrice });
            }
          }}
        >
          <Form.Item name="productName" label="Product Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select placeholder="Select category">
              {categories.map(cat => (
                <Option key={cat.categoryId} value={cat.categoryName}>
                  {cat.categoryName}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="capacity" label="Capacity" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item name="mrpPrice" label="MRP Price (₹)" rules={[{ required: true }]}>
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item name="discountPercent" label="Discount (%)" rules={[{ required: true }]}>
            <Input type="number" min={0} max={100} />
          </Form.Item>
          <Form.Item name="discountPrice" label="Selling Price (₹)">
            <Input type="number" disabled />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
