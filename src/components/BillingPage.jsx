import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Input, Select, Button, Modal, Form, message, Popconfirm } from 'antd';

const { Option } = Select;
const { Search } = Input;

export default function BillingPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [isAddCustomerModalVisible, setIsAddCustomerModalVisible] = useState(false);
  const [addCustomerForm] = Form.useForm();
  const [customerList, setCustomerList] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const allCats = JSON.parse(localStorage.getItem('categories')) || [];
    const publishedCats = allCats.filter(c => c.published);
    const allProds = JSON.parse(localStorage.getItem('products')) || [];
    const customers = JSON.parse(localStorage.getItem('customers')) || [];

    const publishedProds = allProds.filter(p =>
      p.published && publishedCats.some(c => c.categoryName === p.category)
    );

    setCategories(publishedCats);
    setProducts(publishedProds);
    setFilteredProducts(publishedProds);
    setCustomerList(customers);
    setFilteredCustomers(customers);
  }, []);

  const handleSearchCustomer = (value) => {
    const filtered = customerList.filter(c =>
      c.customerName?.toLowerCase().includes(value.toLowerCase()) ||
      c.phone?.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredCustomers(filtered);
  };

  const handleAddToCart = (product) => {
    const [stockStr] = product.quantity.split(' ');
    const stock = parseFloat(stockStr);
    const capacity = parseFloat(product.capacity);
    const existing = cart.find(p => p.productId === product.productId);
    const newQty = existing ? existing.quantity + 1 : 1;
    const totalUsed = newQty * capacity;

    if (totalUsed > stock) {
      return message.error(`Not enough stock. Available: ${stock}`);
    }

    const updatedCart = existing
      ? cart.map(p => p.productId === product.productId ? { ...p, quantity: newQty } : p)
      : [...cart, { ...product, quantity: 1 }];

    setCart(updatedCart);
  };

  const updateProductStocks = () => {
    const updateStockList = (list) =>
      list.map(product => {
        const match = cart.find(c => c.productId === product.productId);
        if (!match) return product;

        const [qtyVal, unit] = product.quantity.split(' ');
        const stock = parseFloat(qtyVal);
        const capacity = parseFloat(product.capacity);
        const soldQty = match.quantity * capacity;
        const remaining = Math.max(stock - soldQty, 0).toFixed(2);
        return { ...product, quantity: `${remaining} ${unit}` };
      });

    const updatedProducts = updateStockList(products);
    const adminProducts = JSON.parse(localStorage.getItem('adminProducts')) || [];
    const updatedAdminProducts = updateStockList(adminProducts);

    localStorage.setItem('products', JSON.stringify(updatedProducts));
    localStorage.setItem('adminProducts', JSON.stringify(updatedAdminProducts));
    setProducts(updatedProducts.filter(p => p.published));
  };

  const handleNext = () => {
    if (!selectedCustomer) return message.error("Select a customer");
    if (cart.length === 0) return message.error("Cart is empty");

    const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
    const total = cart.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);

    updateProductStocks();

    const bill = {
      items: cart,
      date: new Date().toLocaleString(),
      total,
      userId: currentUser.userId || 'N/A',
      userRole: currentUser.role || 'user',
      customer: selectedCustomer,
      customerName: selectedCustomer.customerName,
      phone: selectedCustomer.phone,
      address: selectedCustomer.address,
      amountPaid: total
    };

    const sales = JSON.parse(localStorage.getItem('sales')) || [];
    localStorage.setItem('sales', JSON.stringify([...sales, bill]));
    message.success("Bill saved successfully");

    navigate('/bill-summary', { state: { billDetails: bill, fromBilling: true } });
  };

  const handleEditCustomer = (record) => {
    setEditingCustomer(record);
    addCustomerForm.setFieldsValue(record);
    setIsAddCustomerModalVisible(true);
  };

  const handleDeleteCustomer = (id) => {
    const updated = customerList.filter(c => c.customerId !== id);
    setCustomerList(updated);
    setFilteredCustomers(updated);
    localStorage.setItem("customers", JSON.stringify(updated));
    message.success("Customer deleted");
  };

  const increaseQty = (productId) => {
    const product = products.find(p => p.productId === productId);
    if (product) handleAddToCart(product);
  };

  const decreaseQty = (productId) => {
    const updated = cart.map(item => {
      if (item.productId === productId) {
        return { ...item, quantity: Math.max(item.quantity - 1, 1) };
      }
      return item;
    });
    setCart(updated);
  };

  const totalCartValue = cart.reduce((sum, item) => sum + item.quantity * item.sellingPrice, 0);

  return (
    <div style={{
      backgroundImage: `url("/images/bg3.jpeg")`,
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      minHeight: '100vh',
      padding: 20
    }}>
      <h2 style={{ color: 'white' }}>Billing Page</h2>

      <Button onClick={() => setIsCustomerModalVisible(true)} style={{ marginRight: 8 }}>Select Customer</Button>
      <Button type="primary" onClick={() => {
        setEditingCustomer(null);
        addCustomerForm.resetFields();
        setIsAddCustomerModalVisible(true);
      }}>+ Add Customer</Button>

      {selectedCustomer && (
        <div style={{
          backgroundColor: 'white',
          padding: '10px 15px',
          borderRadius: '10px',
          margin: '15px 0',
          maxWidth: '400px',
          boxShadow: '0 0 10px rgba(0,0,0,0.3)'
        }}>
          <h3 style={{ marginBottom: 5 }}>Selected Customer</h3>
          <p><strong>Name:</strong> {selectedCustomer.customerName}</p>
          <p><strong>ID:</strong> {selectedCustomer.customerId}</p>
          <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
          <p><strong>Address:</strong> {selectedCustomer.address}</p>
        </div>
      )}

      <Input.Search
        placeholder="Search product"
        value={searchTerm}
        onChange={e => {
          const val = e.target.value.toLowerCase();
          setSearchTerm(val);
          const filtered = products.filter(p =>
            p.productName.toLowerCase().includes(val) ||
            p.category.toLowerCase().includes(val)
          );
          setFilteredProducts(filtered);
        }}
        style={{ marginBottom: 10 }}
      />

      <Select
        value={selectedCategory}
        onChange={(value) => {
          setSelectedCategory(value);
          const filtered = value ? products.filter(p => p.category === value) : products;
          setFilteredProducts(filtered);
        }}
        placeholder="Filter by category"
        style={{ width: '50%', marginBottom: 10 }}
      >
        {categories.map(c => (
          <Option key={c.categoryId} value={c.categoryName}>{c.categoryName}</Option>
        ))}
      </Select>

      <Table dataSource={filteredProducts} rowKey="productId" pagination={false} columns={[
        { title: 'Product', dataIndex: 'productName' },
        { title: 'Stock', dataIndex: 'quantity' },
        { title: 'Capacity', dataIndex: 'capacity' },
        { title: 'MRP (₹)', dataIndex: 'mrpPrice' },
        { title: 'Selling Price (₹)', dataIndex: 'sellingPrice' },
        {
          title: 'Add',
          render: (_, r) => <Button onClick={() => handleAddToCart(r)}>Add</Button>
        }
      ]} />

      <h3 style={{ color: 'white' }}>Cart</h3>
      <Table
        dataSource={cart}
        rowKey="productId"
        pagination={{ pageSize: 5 }}
        columns={[
          { title: 'Product', dataIndex: 'productName' },
          {
            title: 'Qty',
            render: (_, r) => (
              <>
                <Button size="small" onClick={() => decreaseQty(r.productId)}>-</Button>
                <span style={{ margin: '0 10px' }}>{r.quantity}</span>
                <Button size="small" onClick={() => increaseQty(r.productId)}>+</Button>
              </>
            )
          },
          {
            title: 'Subtotal',
            render: (_, r) => `₹${(r.quantity * r.sellingPrice).toFixed(2)}`
          },
          {
            title: 'Remove',
            render: (_, r) => (
              <Button danger onClick={() => setCart(cart.filter(item => item.productId !== r.productId))}>
                Remove
              </Button>
            )
          }
        ]}
      />

      <div style={{ marginTop: 10, color: 'white' }}>
        <strong>Total: ₹{totalCartValue.toFixed(2)}</strong>
      </div>

      <div style={{ marginTop: 10 }}>
        <Button danger onClick={() => setCart([])} style={{ marginRight: 8 }}>Clear Cart</Button>
        <Button type="primary" onClick={handleNext}>Proceed to Bill</Button>
      </div>

      {/* Customer Selection Modal */}
      <Modal title="Select Customer" open={isCustomerModalVisible} onCancel={() => setIsCustomerModalVisible(false)} footer={null}>
        <Search placeholder="Search customer" allowClear onChange={(e) => handleSearchCustomer(e.target.value)} style={{ marginBottom: 10 }} />
        <Table dataSource={filteredCustomers} rowKey="customerId" pagination={{ pageSize: 5 }} columns={[
          { title: 'ID', dataIndex: 'customerId' },
          { title: 'Name', dataIndex: 'customerName' },
          {
            title: 'Actions',
            render: (_, r) => (
              <>
                <Button type="link" onClick={() => {
                  setSelectedCustomer(r);
                  setIsCustomerModalVisible(false);
                }}>Select</Button>
                <Button type="link" onClick={() => handleEditCustomer(r)}>Edit</Button>
                <Popconfirm title="Delete this customer?" onConfirm={() => handleDeleteCustomer(r.customerId)}>
                  <Button type="link" danger>Delete</Button>
                </Popconfirm>
              </>
            )
          }
        ]} />
      </Modal>

      {/* Add/Edit Customer Modal */}
      <Modal
        title={editingCustomer ? "Edit Customer" : "Add New Customer"}
        open={isAddCustomerModalVisible}
        onCancel={() => setIsAddCustomerModalVisible(false)}
        onOk={() => {
          addCustomerForm
            .validateFields()
            .then(values => {
              let updated = [...customerList];
              if (editingCustomer) {
                updated = updated.map(c =>
                  c.customerId === editingCustomer.customerId ? { ...c, ...values } : c
                );
                message.success("Customer updated successfully");
              } else {
                const existingIds = customerList.map(c => parseInt(c.customerId?.replace('C', '')) || 0);
                const nextIdNum = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
                const newId = `C${String(nextIdNum).padStart(3, '0')}`;
                const newCustomer = { ...values, customerId: newId };
                updated.push(newCustomer);
                message.success("Customer added successfully");
              }

              localStorage.setItem("customers", JSON.stringify(updated));
              setCustomerList(updated);
              setFilteredCustomers(updated);
              setIsAddCustomerModalVisible(false);
              addCustomerForm.resetFields();
              setEditingCustomer(null);
            })
            .catch(() => {
              message.error("Please fix validation errors.");
            });
        }}
        okText={editingCustomer ? "Update" : "Add"}
      >
        <Form form={addCustomerForm} layout="vertical" validateTrigger="onSubmit">
          <Form.Item
            name="customerName"
            label="Customer Name"
            rules={[
              { required: true, message: 'Please enter Customer Name' },
              { min: 3, message: 'Name should be at least 3 characters' }
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Address">
            <Input />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Phone Number"
            rules={[
              { required: true, message: 'Please enter Phone Number' },
              { pattern: /^[6-9]\d{9}$/, message: 'Enter valid 10-digit Indian phone number' }
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
