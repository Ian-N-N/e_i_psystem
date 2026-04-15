import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Products from './pages/Products';
import InventoryLogs from './pages/InventoryLogs';
import POS from './pages/POS';
import Login from './pages/Login';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import ShiftHistory from './pages/admin/ShiftHistory';
import AdminAds from './pages/admin/AdminAds';
import AdminRequests from './pages/admin/AdminRequests';
import CustomerLogin from './pages/customer/CustomerLogin';
import LoginSelection from './pages/LoginSelection';
import StoreFront from './pages/customer/StoreFront';
import SalesHistory from './pages/SalesHistory';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CustomerLayout from './layouts/CustomerLayout';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Customer Routes wrapped in header/footer */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<StoreFront />} />
            <Route path="/login" element={<LoginSelection />} />
            <Route path="/customer-login" element={<CustomerLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>
          
          {/* Staff Routes */}
          <Route path="/staff-login" element={<Login />} />
          
          {/* Admin/Cashier Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'cashier']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="pos" element={<POS />} />
              <Route path="products" element={<Products />} />
              <Route path="inventory" element={<InventoryLogs />} />
              <Route path="sales" element={<SalesHistory />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="shifts" element={<ShiftHistory />} />
              <Route path="ads" element={<AdminAds />} />
              <Route path="requests" element={<AdminRequests />} />
            </Route>
          </Route>

          {/* Customer Protected Routes (Future E-Commerce features like Profile) */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
             {/* e.g., <Route path="/orders" element={<CustomerOrders />} /> */}
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
