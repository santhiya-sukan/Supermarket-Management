import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Header from './components/Header';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ManageUsers from './components/ManageUsers';
import ManageCategories from './components/ManageCategories';
import BillingPage from './components/BillingPage';
import UserDashboard from './components/UserDashboard';
import ViewSales from './components/ViewSales';
import AdminManageProducts from './components/AdminManageProducts';
import UserManageProducts from './components/UserManageProducts';
import BillSummaryPage from './components/BillSummaryPage';
import CustomerReceiptPage from './components/CustomerReceiptPage';
import OrderHistory from './pages/OrderHistory';
import UserManageCategories from './components/UserManageCategories';

import './styles/app.css';
import { ConfigProvider } from 'antd';

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  const PrivateRoute = ({ children }) =>
    isAuthenticated ? children : <Navigate to="/" replace />;

  return (
    <>
      {/* Show header only when logged in */}
      {isAuthenticated && <Header />}

      <Routes>
        {/* Public Route */}
        <Route path="/" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={<PrivateRoute><Dashboard /></PrivateRoute>}
        />
        <Route
          path="/manage-users"
          element={<PrivateRoute><ManageUsers /></PrivateRoute>}
        />
        <Route
          path="/manage-categories"
          element={
            <PrivateRoute>
              {user?.role === 'admin' ? <ManageCategories /> : <UserManageCategories />}
            </PrivateRoute>
          }
        />
        <Route
          path="/billing"
          element={<PrivateRoute><BillingPage /></PrivateRoute>}
        />
        <Route path="/receipt" element={<CustomerReceiptPage />} />
        <Route
          path="/user-dashboard"
          element={<PrivateRoute><UserDashboard /></PrivateRoute>}
        />
        <Route
          path="/user-manage-products"
          element={<PrivateRoute><UserManageProducts /></PrivateRoute>}
        />
        <Route
          path="/bill-summary"
          element={<PrivateRoute><BillSummaryPage /></PrivateRoute>}
        />
        <Route
          path="/view-sales"
          element={<PrivateRoute><ViewSales /></PrivateRoute>}
        />
        <Route
          path="/order-history"
          element={<PrivateRoute><OrderHistory /></PrivateRoute>}
        />
        <Route
          path="/manage-products"
          element={
            <PrivateRoute>
              {user?.role === 'admin' ? <AdminManageProducts /> : <UserManageProducts />}
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ConfigProvider>
      <Router>
        <AppRoutes />
      </Router>
    </ConfigProvider>
  );
}
