import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../shared/lib/supabase';

// --- OAuth callback page: handles redirect from external auth providers ---
// After an OAuth sign-in (Google, GitHub), Supabase redirects here with the
// session in the URL hash fragment. onAuthStateChange fires once Supabase has
// processed that fragment and restored the session, so we rely on it rather
// than getSession() (which may race against the hash processing).
export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sess) => {
        if (event === 'SIGNED_IN' && sess) {
          // Clear the OAuth hash fragment so the URL doesn't end in "#..."
          window.location.hash = '';
          const role =
            sess.user.app_metadata?.app_role ??
            sess.user.user_metadata?.role;
          navigate(role === 'Admin' ? '/admin' : role === 'Agent' ? '/agent' : role === 'Landlord' ? '/landlord' : '/', { replace: true });
        } else if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
          navigate('/login', { replace: true });
        }
      },
    );
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Placeholder content shown briefly during the redirect
  return <div>Authenticating...</div>;
}
