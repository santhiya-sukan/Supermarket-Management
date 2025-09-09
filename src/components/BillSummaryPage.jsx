import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Table } from 'antd';

export default function BillSummaryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const billDetails = location.state?.billDetails;

  if (!billDetails) {
    return <p>No bill data available.</p>;
  }

  const columns = [
    { title: 'Item', dataIndex: 'productName' },
    { title: 'Qty', dataIndex: 'quantity' },
    {
      title: 'Unit Price (₹)',
      render: (_, record) => {
        const unitPrice =
          parseFloat(record.discountPrice ?? record.sellingPrice ?? 0);
        return `₹${unitPrice.toFixed(2)}`;
      },
    },
    {
      title: 'Capacity',
      render: (_, record) => record.capacity || '-',
    },
    {
      title: 'Total',
      render: (_, record) => {
        const qty = parseFloat(record.quantity) || 0;
        const price = parseFloat(record.discountPrice ?? record.sellingPrice ?? 0) || 0;
        return `₹${(qty * price).toFixed(2)}`;
      },
    },
  ];

  return (
    <div style={{ padding: 20, maxWidth: 700, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 10 }}>
        <h2>Saravana Supermarket</h2>
        <p>Paramathi Velur</p>
      </div>

      <p><strong>Date:</strong> {billDetails.date}</p>
      <p><strong>Customer:</strong> {billDetails.customer?.customerName} ({billDetails.customer?.customerId})</p>
      <p><strong>Phone:</strong> {billDetails.customer?.phone}</p>
      <p><strong>Address:</strong> {billDetails.customer?.address}</p>
      <p><strong>Sold By (User ID):</strong> {billDetails.userId}</p>
      <p><strong>User Role:</strong> {billDetails.userRole}</p>

      <Table
        dataSource={billDetails.items || []}
        rowKey="productId"
        pagination={false}
        columns={columns}
      />

      <h3 style={{ textAlign: 'right', marginTop: 10 }}>
        Total: ₹{billDetails.total?.toFixed(2)}
      </h3>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        <Button onClick={() => navigate(-1)}>Back</Button>
        <Button
          type="primary"
          onClick={() => {
            navigate('/receipt', { state: { billDetails } });
          }}
        >
          Paid
        </Button>
      </div>
    </div>
  );
}
