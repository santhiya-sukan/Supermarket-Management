import React, { useEffect, useState } from 'react';
import { Table, Input, Button, message } from 'antd';
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import '../styles/app.css';

export default function ViewSales() {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const storedSales = JSON.parse(localStorage.getItem('sales')) || [];
    setSales(storedSales);
    setFilteredSales(storedSales);
  }, []);

  const groupByDate = (sales) => {
    const grouped = {};
    sales.forEach(sale => {
      const dateOnly = sale.date.split(',')[0];
      if (!grouped[dateOnly]) grouped[dateOnly] = [];
      grouped[dateOnly].push(sale);
    });

    return Object.entries(grouped).map(([date, sales]) => {
      const total = sales.reduce((sum, s) => sum + (s.total ?? 0), 0);
      const profit = sales.reduce((sum, s) =>
        sum + (s.items?.reduce((itemSum, item) =>
          itemSum + (((item.sellingPrice ?? 0) - (item.buyingPrice ?? 0)) * (item.quantity ?? 0)), 0) ?? 0), 0);
      return { key: date, date, total, profit };
    });
  };

  const groupByMonth = (sales) => {
    const grouped = {};
    sales.forEach(sale => {
      const dateObj = new Date(sale.date);
      const month = dateObj.toLocaleString('default', { month: 'short' });
      const year = dateObj.getFullYear();
      const key = `${month} ${year}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(sale);
    });

    return Object.entries(grouped).map(([month, sales]) => {
      const total = sales.reduce((sum, s) => sum + (s.total ?? 0), 0);
      const profit = sales.reduce((sum, s) =>
        sum + (s.items?.reduce((itemSum, item) =>
          itemSum + (((item.sellingPrice ?? 0) - (item.buyingPrice ?? 0)) * (item.quantity ?? 0)), 0) ?? 0), 0);
      return { key: month, month, total, profit };
    });
  };

  const groupByYear = (sales) => {
    const grouped = {};
    sales.forEach(sale => {
      const year = new Date(sale.date).getFullYear();
      if (!grouped[year]) grouped[year] = [];
      grouped[year].push(sale);
    });

    return Object.entries(grouped).map(([year, sales]) => {
      const total = sales.reduce((sum, s) => sum + (s.total ?? 0), 0);
      const profit = sales.reduce((sum, s) =>
        sum + (s.items?.reduce((itemSum, item) =>
          itemSum + (((item.sellingPrice ?? 0) - (item.buyingPrice ?? 0)) * (item.quantity ?? 0)), 0) ?? 0), 0);
      return { key: year, year, total, profit };
    });
  };

  const calculateProductSales = () => {
    const productMap = {};
    sales.forEach(sale => {
      (sale.items || []).forEach(item => {
        if (!productMap[item.productName]) {
          productMap[item.productName] = { productName: item.productName, quantity: 0 };
        }
        productMap[item.productName].quantity += item.quantity ?? 0;
      });
    });

    const productArray = Object.values(productMap);
    const sorted = productArray.sort((a, b) => b.quantity - a.quantity);
    return {
      topProducts: sorted.slice(0, 5),
      bottomProducts: sorted.slice(-5).reverse()
    };
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    const lower = value.toLowerCase();
    const filtered = sales.filter(sale =>
      sale.userId?.toLowerCase().includes(lower) ||
      sale.userRole?.toLowerCase().includes(lower)
    );
    setFilteredSales(filtered);
  };

  const deleteAllSales = () => {
    localStorage.removeItem('sales');
    setSales([]);
    setFilteredSales([]);
    message.success('All sales cleared');
  };

  const dailyData = groupByDate(filteredSales);
  const monthlyData = groupByMonth(filteredSales);
  const yearlyData = groupByYear(filteredSales);
  const { topProducts, bottomProducts } = calculateProductSales();

  const columns = (labelKey) => [
    { title: labelKey, dataIndex: labelKey.toLowerCase(), key: labelKey.toLowerCase() },
    {
      title: 'Total Sales', dataIndex: 'total', key: 'total',
      render: val => `₹${(val ?? 0).toFixed(2)}`
    },
    {
      title: 'Total Profit', dataIndex: 'profit', key: 'profit',
      render: val => (
        <span style={{ color: val < 0 ? 'red' : 'green' }}>
          ₹{(val ?? 0).toFixed(2)}
        </span>
      )
    }
  ];

  return (
    <div
      style={{
        backgroundImage: `url('/images/bg4.jpeg')`,
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        minHeight: '100vh',
        padding: 20
      }}
    >
      <h2 style={{ color: 'white' }}>Sales Report</h2>

      <Input.Search
        placeholder="Search by User ID or Role"
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value)}
        style={{ width: 400, marginBottom: 16 }}
        allowClear
      />

      {sales.length > 0 && (
        <Button danger onClick={deleteAllSales} style={{ marginBottom: 16 }}>
          Delete All Sales
        </Button>
      )}

      <div className="section">
        <h3>Daily Sales Summary</h3>
        <Table dataSource={dailyData} columns={columns('Date')} rowKey="date" bordered pagination={false} />
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Total Sales" fill="#8884d8" />
              <Bar dataKey="profit" name="Total Profit" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section">
        <h3>Monthly Sales Summary</h3>
        <Table dataSource={monthlyData} columns={columns('Month')} rowKey="month" bordered pagination={false} />
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Total Sales" fill="#8884d8" />
              <Bar dataKey="profit" name="Total Profit" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section">
        <h3>Yearly Sales Summary</h3>
        <Table dataSource={yearlyData} columns={columns('Year')} rowKey="year" bordered pagination={false} />
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yearlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Total Sales" fill="#8884d8" />
              <Bar dataKey="profit" name="Total Profit" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section">
        <h3>Top 5 Highly Sold Products</h3>
        <Table dataSource={topProducts} columns={[
          { title: 'Product Name', dataIndex: 'productName', key: 'productName' },
          { title: 'Quantity Sold', dataIndex: 'quantity', key: 'quantity' }
        ]} rowKey="productName" pagination={false} bordered />
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="productName" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantity" name="Quantity Sold" fill="#00C49F" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section">
        <h3>Bottom 5 Least Sold Products</h3>
        <Table dataSource={bottomProducts} columns={[
          { title: 'Product Name', dataIndex: 'productName', key: 'productName' },
          { title: 'Quantity Sold', dataIndex: 'quantity', key: 'quantity' }
        ]} rowKey="productName" pagination={false} bordered />
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bottomProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="productName" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantity" name="Quantity Sold" fill="#FF8042" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
