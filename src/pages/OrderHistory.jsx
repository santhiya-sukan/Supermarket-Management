import React, { useEffect, useState } from 'react';
import {
  Table,
  Typography,
  Button,
  Popconfirm,
  message,
  DatePicker,
  Input,
  Space,
} from 'antd';
import {
  ArrowLeftOutlined,
  FileTextOutlined,
  DeleteOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import '../styles/app.css';

const { RangePicker } = DatePicker;

export default function OrderHistory() {
  const [allSales, setAllSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [groupedSales, setGroupedSales] = useState({});
  const [searchCustomer, setSearchCustomer] = useState('');
  const [dateRange, setDateRange] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const storedSales = JSON.parse(localStorage.getItem('sales')) || [];
    const sorted = storedSales.sort((a, b) => new Date(b.date) - new Date(a.date));
    setAllSales(sorted);
    filterAndGroup(sorted);
  }, []);

  const filterAndGroup = (salesList) => {
    let filtered = salesList;

    if (searchCustomer) {
      filtered = filtered.filter((sale) =>
        sale.customer?.customerName?.toLowerCase().includes(searchCustomer.toLowerCase())
      );
    }

    if (dateRange.length === 2) {
      const [start, end] = dateRange;
      filtered = filtered.filter((sale) => {
        const saleDate = dayjs(sale.date);
        return saleDate.isAfter(start.subtract(1, 'day')) && saleDate.isBefore(end.add(1, 'day'));
      });
    }

    setFilteredSales(filtered);

    const grouped = {};
    filtered.forEach((sale) => {
      const dateKey = dayjs(sale.date).format('DD MMMM YYYY');
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(sale);
    });

    setGroupedSales(grouped);
  };

  const getTotalAmount = (items = []) =>
    items.reduce((sum, item) => {
      const price = item.discountPrice ?? item.sellingPrice ?? 0;
      return sum + price * item.quantity;
    }, 0);

  const handleDelete = (dateKey, record) => {
    const updated = allSales.filter(
      (sale) =>
        !(
          sale.date === record.date &&
          JSON.stringify(sale.items) === JSON.stringify(record.items)
        )
    );
    localStorage.setItem('sales', JSON.stringify(updated));
    setAllSales(updated);
    filterAndGroup(updated);
    message.success('Order deleted');
  };

  const handleDeleteAll = () => {
    localStorage.removeItem('sales');
    setAllSales([]);
    setGroupedSales({});
    setFilteredSales([]);
    message.success('All orders deleted');
  };

  const renderProductTable = (record) => {
    const productColumns = [
      {
        title: 'Product Name',
        dataIndex: 'productName',
        key: 'productName',
      },
      {
        title: 'Quantity',
        dataIndex: 'quantity',
        key: 'quantity',
      },
      {
        title: 'MRP',
        dataIndex: 'mrpPrice',
        render: (val) => `₹${(val ?? 0).toFixed(2)}`,
      },
      {
        title: 'Discount (%)',
        dataIndex: 'discountPercent',
        render: (val) => `${(val ?? 0).toFixed(2)}%`,
      },
      {
        title: 'Selling Price',
        dataIndex: 'discountPrice',
        render: (_, item) =>
          `₹${(item.discountPrice ?? item.sellingPrice ?? 0).toFixed(2)}`,
      },
      {
        title: 'Total',
        render: (_, item) => {
          const price = item.discountPrice ?? item.sellingPrice ?? 0;
          return `₹${(price * item.quantity).toFixed(2)}`;
        },
      },
    ];

    return (
      <Table
        dataSource={record.items}
        columns={productColumns}
        rowKey={(item, index) => `${record.date}-${index}`}
        pagination={false}
        size="small"
      />
    );
  };

  const columns = (dateKey) => [
    {
      title: 'Customer Name',
      dataIndex: ['customer', 'customerName'],
      className: 'custom-header',
      render: (val) => val || '-',
    },
    {
      title: 'Phone',
      dataIndex: ['customer', 'phone'],
      className: 'custom-header',
      render: (val) => val || '-',
    },
    {
      title: 'Address',
      dataIndex: ['customer', 'address'],
      className: 'custom-header',
      render: (val) => val || '-',
    },
    {
      title: 'Amount Paid',
      dataIndex: 'items',
      className: 'custom-header',
      render: (_, record) =>
        `₹${getTotalAmount(record.items).toFixed(2)}`,
    },
    {
      title: 'Actions',
      className: 'custom-header',
      render: (_, record) => (
        <Popconfirm
          title="Delete this order?"
          onConfirm={() => handleDelete(dateKey, record)}
        >
          <Button danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  const exportToExcel = () => {
    const exportData = filteredSales.map((sale) => ({
      Date: dayjs(sale.date).format('DD/MM/YYYY'),
      Customer: sale.customer?.customerName ?? '-',
      Phone: sale.customer?.phone ?? '-',
      Address: sale.customer?.address ?? '-',
      Amount: getTotalAmount(sale.items).toFixed(2),
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Order History');
    XLSX.writeFile(wb, 'Order_History.xlsx');
  };

  const exportToPDF = async () => {
    const input = document.getElementById('order-history');
    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, width, height);
    pdf.save('Order_History.pdf');
  };

  return (
    <div style={{ padding: 20 }}>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        Back
      </Button>

      <Typography.Title level={2} style={{ textAlign: 'center' }}>
        <FileTextOutlined style={{ marginRight: 10 }} />
        Order History (Day-wise)
      </Typography.Title>

      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <RangePicker
          onChange={(dates) => {
            setDateRange(dates);
            filterAndGroup(allSales);
          }}
        />
        <Input
          placeholder="Search by customer name"
          onChange={(e) => {
            setSearchCustomer(e.target.value);
            filterAndGroup(allSales);
          }}
        />
        <Button icon={<DownloadOutlined />} onClick={exportToExcel}>
          Export Excel
        </Button>
        <Button icon={<DownloadOutlined />} onClick={exportToPDF}>
          Export PDF
        </Button>
        <Popconfirm title="Delete all orders?" onConfirm={handleDeleteAll}>
          <Button danger icon={<DeleteOutlined />}>
            Delete All
          </Button>
        </Popconfirm>
      </Space>

      <div id="order-history">
        {Object.keys(groupedSales).map((dateKey) => {
          const totalForDay = groupedSales[dateKey].reduce(
            (sum, s) => sum + getTotalAmount(s.items),
            0
          );

          return (
            <div key={dateKey} style={{ marginBottom: 30 }}>
              <Typography.Title level={4}>
                🗓 {dateKey} — Total sales: ₹{totalForDay.toFixed(2)}
              </Typography.Title>
              <Table
                dataSource={groupedSales[dateKey]}
                columns={columns(dateKey)}
                rowKey={(record, index) => `${record.date}-${index}`}
                expandable={{ expandedRowRender: renderProductTable }}
                pagination={false}
                bordered
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
