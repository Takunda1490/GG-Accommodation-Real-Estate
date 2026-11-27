import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { DarkModeProvider } from './shared/context/DarkModeContext';
import { ToastProvider } from './shared/context/ToastContext';

// --- Application entry point ---
// Mounts the React app into the #root DOM element, wrapping it with:
//   StrictMode       - development-mode double-invocation for side-effect detection
//   BrowserRouter    - client-side routing via HTML5 history API
//   AuthProvider     - Supabase authentication context for all child components
//   ToastProvider    - app-wide success/error toast notifications
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DarkModeProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </DarkModeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
