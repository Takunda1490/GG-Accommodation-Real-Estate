import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import PageTransition from './shared/components/PageTransition';
import { ProtectedRoute } from './shared/components/ProtectedRoute';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import AuthCallback from './features/auth/AuthCallback';
import Home from './features/public/Home';
import Browse from './features/properties/Browse';
import PropertyDetail from './features/properties/PropertyDetail';
import LeaseDetail from './features/leases/LeaseDetail';
import About from './features/public/About';
import Contact from './features/public/Contact';
import Service from './features/public/Service';
import News from './features/public/News';
import NotificationCenter from './features/notifications/NotificationCenter';
import Dashboard from './features/public/Dashboard';
import Header from './features/public/Header';
import Footer from './features/public/Footer';
import AdminDashboard from './features/admin/AdminDashboard';
import AgentDashboard from './features/agent/AgentDashboard';
import LandlordDashboard from './features/landlord/LandlordDashboard';
import TenantDashboard from './features/tenant/TenantDashboard';
import AgentCreateProperty from './features/agent/AgentCreateProperty';
import AgentEditProperty from './features/agent/AgentEditProperty';
import AgentLeases from './features/agent/AgentLeases';
import AdminUsers from './features/admin/AdminUsers';
import AdminAllProperties from './features/admin/AdminAllProperties';
import AdminAllLeases from './features/admin/AdminAllLeases';
import AdminPayments from './features/admin/AdminPayments';
import AdminBroadcast from './features/admin/AdminBroadcast';
import AdminNotifications from './features/admin/AdminNotifications';
import LandlordCreateProperty from './features/landlord/LandlordCreateProperty';
import TenantPayments from './features/tenant/TenantPayments';
import AgentCreateLease from './features/agent/AgentCreateLease';
import LandlordCreateLease from './features/landlord/LandlordCreateLease';
import AdminCreateLease from './features/admin/AdminCreateLease';
import AdminEditLease from './features/admin/AdminEditLease';
import AdminAuditLog from './features/admin/AdminAuditLog';
import AgentEditLease from './features/agent/AgentEditLease';
import LandlordEditLease from './features/landlord/LandlordEditLease';
import PropertyPurchase from './features/properties/PropertyPurchase';
import AdminLayout from './features/admin/AdminLayout';
import AgentLayout from './features/agent/AgentLayout';
import LandlordLayout from './features/landlord/LandlordLayout';
import ErrorBoundary from './shared/components/ErrorBoundary';
import NotFound from './shared/components/NotFound';

// --- Root application component ---
// Defines the overall page shell (Header + main + Footer) and all application routes.
function App() {
  return (
    <ErrorBoundary>
      <PageTransition>
        <Routes>
          {/* Admin console: own shell, no marketing Header/Footer */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/properties" element={<AdminAllProperties />} />
              <Route path="/admin/leases" element={<AdminAllLeases />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/broadcast" element={<AdminBroadcast />} />
              <Route path="/admin/notifications" element={<AdminNotifications />} />
              <Route path="/admin/leases/new" element={<AdminCreateLease />} />
              <Route path="/admin/leases/:id/edit" element={<AdminEditLease />} />
              <Route path="/admin/audit" element={<AdminAuditLog />} />
            </Route>
          </Route>

          {/* Agent console: own shell, no marketing Header/Footer */}
          <Route element={<ProtectedRoute allowedRoles={['Agent', 'Admin']} />}>
            <Route element={<AgentLayout />}>
              <Route path="/agent" element={<AgentDashboard />} />
              <Route path="/agent/properties/new" element={<AgentCreateProperty />} />
              <Route path="/agent/properties/:id/edit" element={<AgentEditProperty />} />
              <Route path="/agent/leases" element={<AgentLeases />} />
              <Route path="/agent/leases/new" element={<AgentCreateLease />} />
              <Route path="/agent/leases/:id/edit" element={<AgentEditLease />} />
            </Route>
          </Route>

          {/* Landlord console: own shell, no marketing Header/Footer */}
          <Route element={<ProtectedRoute allowedRoles={['Landlord', 'Admin']} />}>
            <Route element={<LandlordLayout />}>
              <Route path="/landlord" element={<LandlordDashboard />} />
              <Route path="/landlord/properties/new" element={<LandlordCreateProperty />} />
              <Route path="/landlord/leases/new" element={<LandlordCreateLease />} />
              <Route path="/landlord/leases/:id/edit" element={<LandlordEditLease />} />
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
              <Route path="/properties/:id/purchase" element={<PropertyPurchase />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['Tenant', 'Admin']} />}>
              <Route path="/tenant" element={<TenantDashboard />} />
              <Route path="/tenant/payments" element={<TenantPayments />} />
            </Route>

            {/* Catch-all: 404 page */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </PageTransition>
    </ErrorBoundary>
  );
}

export default App;
