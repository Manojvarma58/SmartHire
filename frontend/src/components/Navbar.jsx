import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white px-6 py-4 flex justify-between items-center shadow">
      <Link to="/" className="text-xl font-bold">🎯 SmartHire</Link>
      {user && (
        <div className="flex items-center gap-4">
          <span className="text-sm">👋 {user.name}</span>
          <Link to="/resume" className="text-sm hover:underline">Resume</Link>
          <Link to="/jobs" className="text-sm hover:underline">Jobs</Link>
          <button
            onClick={handleLogout}
            className="bg-white text-indigo-600 px-3 py-1 rounded text-sm font-medium hover:bg-indigo-50"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}