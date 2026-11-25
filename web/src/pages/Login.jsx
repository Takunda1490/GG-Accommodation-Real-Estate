import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default function Login() {
  // --- Form state ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // --- Auth context methods + router navigation ---
  const { signIn, signInEmail } = useAuth();
  const navigate = useNavigate();

  // --- OAuth sign-in handler (Google, GitHub) ---
  const handleOAuth = async (provider) => {
    setError('');
    try {
      await signIn(provider);
    } catch (err) {
      setError(err.message || 'OAuth sign-in failed');
    }
  };

  // --- Email/password sign-in handler ---
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
try {
        const { data } = await signInEmail(email, password);
        const role = data?.user?.app_metadata?.app_role ?? data?.user?.user_metadata?.role;
        const redirectPath = role === 'Admin' ? '/admin' : role === 'Agent' ? '/agent' : role === 'Landlord' ? '/landlord' : '/';
        navigate(redirectPath);
      } catch (err) {
      setError(err.message || 'Email sign-in failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-md w-full bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-dark mb-2 text-center">Login</h2>
        {error && <div className="text-red-600 text-sm mb-6 text-center">{error}</div>}

        {/* Google OAuth button */}
        <button
          onClick={() => handleOAuth('google')}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 mb-3 border border-gray-300 rounded-lg bg-white text-dark font-medium hover:bg-accent transition-colors"
        >
          <FontAwesomeIcon icon={faGoogle} className="w-5 h-5 flex-shrink-0" />
          Continue with Google
        </button>

        <hr className="mb-6 border-gray-200" />

        {/* Email/password form */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-3 bg-dark text-white font-bold rounded-lg hover:bg-gray-800 transition-colors"
          >
            Sign in with Email
          </button>
        </form>

        {/* Link to registration page */}
        <p className="mt-6 text-sm text-center text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
