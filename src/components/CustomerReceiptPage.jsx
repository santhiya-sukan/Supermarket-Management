import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Table, Divider } from 'antd';
import '../styles/app.css';

export default function CustomerReceiptPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const billDetails = location.state?.billDetails;

  useEffect(() => {
    if (!billDetails) navigate('/billing');
  }, [billDetails, navigate]);

  const columns = [
    { title: 'Product', dataIndex: 'productName' },
    { title: 'Qty', dataIndex: 'quantity' },
    {
      title: 'Unit Price (₹)',
      render: (_, record) => {
        const price = parseFloat(record.discountPrice ?? record.sellingPrice ?? 0);
        return `₹${price.toFixed(2)}`;
      },
    },
    {
      title: 'Total',
      render: (_, record) => {
        const qty = parseFloat(record.quantity) || 0;
        const price = parseFloat(record.discountPrice ?? record.sellingPrice ?? 0);
        return `₹${(qty * price).toFixed(2)}`;
      },
    }
  ];

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: 24, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <h1 style={{ marginBottom: 4, color: '#b22222' }}>SARAVANA SUPERMARKET</h1>
        <p style={{ margin: 0 }}>Paramathi Velur, Namakkal</p>
        <p>GSTIN: 33XXXXXXXZZZZZ</p>
      </div>

      <Divider />

      <div style={{ marginBottom: 10 }}>
        <p><strong>Bill No:</strong> {`BILL-${Date.now().toString().slice(-6)}`}</p>
        <p><strong>Date:</strong> {billDetails?.date}</p>
        <p><strong>Customer:</strong> {billDetails.customer?.customerName} ({billDetails.customer?.customerId})</p>
        <p><strong>Phone:</strong> {billDetails.customer?.phone}</p>
        <p><strong>Address:</strong> {billDetails.customer?.address}</p>
        <p><strong>Handled By:</strong> {billDetails.userId} ({billDetails.userRole})</p>
      </div>

      <Divider orientation="left">Purchased Items</Divider>
      <Table
        dataSource={billDetails.items || []}
        rowKey="productId"
        pagination={false}
        columns={columns}
        size="small"
        bordered
      />

      <Divider />

      <h3 style={{ textAlign: 'right' }}>Total Amount: ₹{billDetails.total?.toFixed(2)}</h3>

      <div style={{ textAlign: 'center', marginTop: 30 }}>
        <p>Thank you for shopping with us!</p>
        <p>Visit Again</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        <Button onClick={() => navigate('/billing')}>Back to Billing</Button>
        <Button type="primary" onClick={() => window.print()}>Print Receipt</Button>
      </div>
    </div>
  );
}
