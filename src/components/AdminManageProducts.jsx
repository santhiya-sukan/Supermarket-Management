import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, InputNumber, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import '../styles/app.css';

const { Option } = Select;

export default function AdminManageProducts() {
  const [form] = Form.useForm();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [publishFilter, setPublishFilter] = useState('all'); // 'all', 'published', 'unpublished'

  useEffect(() => {
    const fetchData = () => {
      const storedProducts = JSON.parse(localStorage.getItem('products')) || [];
      setProducts(storedProducts);
      const storedCategories = JSON.parse(localStorage.getItem('categories')) || [];
      setCategories(storedCategories);
    };

    fetchData();
    const interval = setInterval(fetchData, 1000); // Auto-refresh every second
    return () => clearInterval(interval);
  }, []);

  const showModal = (record = null) => {
    setIsModalVisible(true);
    setEditingProduct(record);
    if (record) {
      const [qtyVal, unit] = record.quantity.split(' ');
      form.setFieldsValue({
        ...record,
        quantityValue: parseFloat(qtyVal),
        unit: unit,
        capacity: parseFloat(record.capacity),
      });
    } else {
      const existingIds = products
        .map(p => p.productId)
        .filter(id => id?.startsWith('P'))
        .map(id => parseInt(id.replace('P', '')))
        .filter(num => !isNaN(num));
      const nextId = Math.max(0, ...existingIds) + 1;
      form.setFieldsValue({ productId: `P${String(nextId).padStart(3, '0')}` });
    }
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      const quantity = `${values.quantityValue} ${values.unit}`;
      const sellingPrice = (
        values.mrpPrice - (values.mrpPrice * values.discountPercent) / 100
      ).toFixed(2);
      const profit = parseFloat(sellingPrice) - values.buyingPrice;
      const productId = values.productId.trim() || `P${Date.now()}`;

      const productData = {
        ...values,
        productId,
        quantity,
        capacity: values.capacity.toString(),
        sellingPrice: parseFloat(sellingPrice),
        profit: parseFloat(profit.toFixed(2)),
        published: editingProduct ? editingProduct.published : false,
      };

      delete productData.quantityValue;
      delete productData.unit;

      const updatedProducts = editingProduct
        ? products.map(p =>
            p.productId === editingProduct.productId ? { ...editingProduct, ...productData } : p
          )
        : [...products, productData];

      localStorage.setItem('products', JSON.stringify(updatedProducts));
      setProducts(updatedProducts);
      message.success(`Product ${editingProduct ? 'updated' : 'added'} successfully.`);
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  const deleteProduct = id => {
    const updated = products.filter(p => p.productId !== id);
    localStorage.setItem('products', JSON.stringify(updated));
    setProducts(updated);
    message.success('Product deleted successfully.');
  };

  const refreshProducts = () => {
    const stored = JSON.parse(localStorage.getItem('products')) || [];
    setProducts(stored);
  };

  const togglePublish = (productId) => {
    const updated = products.map(p =>
      p.productId === productId ? { ...p, published: !p.published } : p
    );
    localStorage.setItem('products', JSON.stringify(updated));
    setProducts(updated);
    message.success(
      `Product ${
        updated.find(p => p.productId === productId).published ? 'published' : 'unpublished'
      } successfully.`
    );
  };

  const filteredProducts = products.filter(p => {
    const search = searchText.toLowerCase();
    const matchesSearch =
      p.productName?.toLowerCase().includes(search) ||
      p.category?.toLowerCase().includes(search) ||
      p.supplier?.toLowerCase().includes(search);

    const matchesPublish =
      publishFilter === 'all' ||
      (publishFilter === 'published' && p.published) ||
      (publishFilter === 'unpublished' && !p.published);

    return matchesSearch && matchesPublish;
  });

  return (
    <div className="product-bg">
      <div style={{ padding: 20 }}>
        <h2>Admin Manage Products</h2>

        <Input.Search
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search by name/category/supplier"
          allowClear
          style={{ width: '50%', marginBottom: 16 }}
        />

        <div style={{ marginBottom: 10 }}>
          <Button type="primary" onClick={() => showModal()}>Add Product</Button>
          <Button icon={<ReloadOutlined />} onClick={refreshProducts} style={{ marginLeft: 10 }}>
            Refresh
          </Button>
          <Select
            value={publishFilter}
            onChange={setPublishFilter}
            style={{ width: 180, marginLeft: 10 }}
          >
            <Option value="all">Show All</Option>
            <Option value="published">Published Only</Option>
            <Option value="unpublished">Unpublished Only</Option>
          </Select>
        </div>

        <Table
          rowKey="productId"
          dataSource={filteredProducts}
          columns={[
            { title: 'ID', dataIndex: 'productId' },
            { title: 'Name', dataIndex: 'productName' },
            { title: 'Total Stock', dataIndex: 'quantity' },
            { title: 'Capacity', dataIndex: 'capacity' },
            { title: 'MRP', dataIndex: 'mrpPrice' },
            { title: 'Buy Price', dataIndex: 'buyingPrice' },
            { title: 'Discount %', dataIndex: 'discountPercent' },
            { title: 'Sell Price', dataIndex: 'sellingPrice' },
            { title: 'Profit', dataIndex: 'profit' },
            { title: 'Category', dataIndex: 'category' },
            { title: 'Supplier', dataIndex: 'supplier' },
            {
              title: 'Status',
              dataIndex: 'published',
              render: (published) => (
                <span style={{ color: published ? 'green' : 'red' }}>
                  {published ? 'Published' : 'Unpublished'}
                </span>
              ),
              sorter: (a, b) => a.published - b.published,
              filters: [
                { text: 'Published', value: true },
                { text: 'Unpublished', value: false },
              ],
              onFilter: (value, record) => record.published === value,
            },
            {
              title: 'Publish',
              render: (_, record) => (
                <Button
                  type={record.published ? 'default' : 'primary'}
                  onClick={() => togglePublish(record.productId)}
                >
                  {record.published ? 'Unpublish' : 'Publish'}
                </Button>
              )
            },
            {
              title: 'Actions',
              render: (_, record) => (
                <>
                  <Button type="link" onClick={() => showModal(record)}>Edit</Button>
                  <Button type="link" danger onClick={() => deleteProduct(record.productId)}>
                    Delete
                  </Button>
                </>
              )
            }
          ]}
        />

        <Modal
          title={editingProduct ? 'Edit Product' : 'Add Product'}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={() => {
            form.resetFields();
            setIsModalVisible(false);
          }}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="productId" label="Product ID" rules={[{ required: true }]}>
              <Input placeholder="Auto-generated if blank" />
            </Form.Item>

            <Form.Item name="productName" label="Product Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>

            <Form.Item label="Total Stock" required>
              <Input.Group compact>
                <Form.Item name="quantityValue" noStyle rules={[{ required: true }]}>
                  <InputNumber min={0.1} style={{ width: '50%' }} placeholder="Value" />
                </Form.Item>
                <Form.Item name="unit" noStyle rules={[{ required: true }]}>
                  <Select style={{ width: '50%' }} placeholder="Unit">
                    <Option value="Kg">Kg</Option>
                    <Option value="Litre">Litre</Option>
                    <Option value="ml">ml</Option>
                    <Option value="packet">Packet</Option>
                    <Option value="piece">Piece</Option>
                    <Option value="bottle">Bottle</Option>
                  </Select>
                </Form.Item>
              </Input.Group>
            </Form.Item>

            <Form.Item name="capacity" label="Per Product Capacity" rules={[{ required: true }]}>
              <Input placeholder="e.g. 0.5 for 500ml" />
            </Form.Item>

            <Form.Item name="mrpPrice" label="MRP (₹)" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="buyingPrice" label="Buying Price (₹)" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="discountPercent" label="Discount (%)" rules={[{ required: true }]}>
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="category" label="Category" rules={[{ required: true }]}>
              <Select showSearch placeholder="Select a category">
                {categories.map(cat => (
                  <Option key={cat.categoryId} value={cat.categoryName}>{cat.categoryName}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item name="supplier" label="Supplier" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}
