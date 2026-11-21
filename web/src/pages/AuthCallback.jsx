import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

// --- OAuth callback page: handles redirect from external auth providers ---
export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if a valid session exists after OAuth redirect
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error || !session) {
        // No valid session — send user back to login
        navigate('/login');
      } else {
        // Valid session — send user to home
        navigate('/');
      }
    });
  }, [navigate]);

  // Placeholder content shown briefly during the redirect
  return <div>Authenticating...</div>;
}
