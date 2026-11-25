import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import PageTransition from './components/PageTransition';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import Home from './pages/Home';
import Browse from './pages/Browse';
import PropertyDetail from './pages/PropertyDetail';
import LeaseDetail from './pages/LeaseDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import Service from './pages/Service';
import News from './pages/News';
import NotificationCenter from './pages/NotificationCenter';
import Dashboard from './pages/Dashboard';
import Header from './components/Header';
import Footer from './components/Footer';
import AdminDashboard from './pages/AdminDashboard';
import AgentDashboard from './pages/AgentDashboard';
import LandlordDashboard from './pages/LandlordDashboard';
import TenantDashboard from './pages/TenantDashboard';
import AgentCreateProperty from './pages/AgentCreateProperty';
import AgentEditProperty from './pages/AgentEditProperty';
import AgentLeases from './pages/AgentLeases';
import AdminUsers from './pages/AdminUsers';
import AdminAllProperties from './pages/AdminAllProperties';
import AdminAllLeases from './pages/AdminAllLeases';
import LandlordCreateProperty from './pages/LandlordCreateProperty';
import TenantPayments from './pages/TenantPayments';
import AdminLayout from './components/admin/AdminLayout';
import AgentLayout from './components/agent/AgentLayout';
import LandlordLayout from './components/landlord/LandlordLayout';

// --- Root application component ---
// Defines the overall page shell (Header + main + Footer) and all application routes.
function App() {
  return (
    <PageTransition>
      <Routes>
        {/* Admin console: own shell, no marketing Header/Footer */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/properties" element={<AdminAllProperties />} />
            <Route path="/admin/leases" element={<AdminAllLeases />} />
          </Route>
        </Route>

        {/* Agent console: own shell, no marketing Header/Footer */}
        <Route element={<ProtectedRoute allowedRoles={['Agent', 'Admin']} />}>
          <Route element={<AgentLayout />}>
            <Route path="/agent" element={<AgentDashboard />} />
            <Route path="/agent/properties/new" element={<AgentCreateProperty />} />
            <Route path="/agent/properties/:id/edit" element={<AgentEditProperty />} />
            <Route path="/agent/leases" element={<AgentLeases />} />
          </Route>
        </Route>

        {/* Landlord console: own shell, no marketing Header/Footer */}
        <Route element={<ProtectedRoute allowedRoles={['Landlord', 'Admin']} />}>
          <Route element={<LandlordLayout />}>
            <Route path="/landlord" element={<LandlordDashboard />} />
            <Route path="/landlord/properties/new" element={<LandlordCreateProperty />} />
          </Route>
        </Route>

        {/* Public + authenticated-user shell (marketing chrome) */}
        <Route
          element={
            <div className="min-h-screen flex flex-col bg-white text-dark">
              <Header />
              <main className="flex-1">
                <Outlet />
              </main>
              <Footer />
            </div>
          }
        >
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/leases/:id" element={<LeaseDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/service" element={<Service />} />
          <Route path="/news" element={<News />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected routes (require authentication) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notifications" element={<NotificationCenter />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Tenant', 'Admin']} />}>
            <Route path="/tenant" element={<TenantDashboard />} />
            <Route path="/tenant/payments" element={<TenantPayments />} />
          </Route>

          {/* Catch-all: redirect unknown paths to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </PageTransition>
  );
}

export default App;
