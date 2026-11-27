import { useAuth } from '../../features/auth/AuthContext';
import { useNavigate, useEffect } from 'react';

export default function Dashboard() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading || !user) return;
    switch (role) {
      case 'Admin':
        navigate('/admin', { replace: true });
        break;
      case 'Agent':
        navigate('/agent', { replace: true });
        break;
      case 'Landlord':
        navigate('/landlord', { replace: true });
        break;
      case 'Tenant':
      default:
        navigate('/tenant', { replace: true });
        break;
    }
  }, [user, role, loading, navigate]);

  return null;
}
