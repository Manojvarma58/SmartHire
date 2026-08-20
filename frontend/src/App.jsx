import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import JobTracker from './pages/JobTracker';
import JobSearch from './pages/JobSearch';
import Companies from './pages/Companies';
import SavedJobs from './pages/SavedJobs';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';

function AppLayout({ children }) {
  const { user } = useAuth();
  if (!user) return children;
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8f7ff' }}>
      <Sidebar />
      <div style={{ marginLeft: 220, flex: 1, padding: '28px 32px', maxWidth: 980 }}>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="bottom-right" toastOptions={{
          style: { borderRadius: 12, fontSize: 14 },
          success: { style: { background: '#dcfce7', color: '#14532d' } },
          error: { style: { background: '#fee2e2', color: '#7f1d1d' } },
        }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/jobs" element={<ProtectedRoute><AppLayout><JobTracker /></AppLayout></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><AppLayout><JobSearch /></AppLayout></ProtectedRoute>} />
          <Route path="/companies" element={<ProtectedRoute><AppLayout><Companies /></AppLayout></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute><AppLayout><SavedJobs /></AppLayout></ProtectedRoute>} />
          <Route path="/resume" element={<ProtectedRoute><AppLayout><ResumeUpload /></AppLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}