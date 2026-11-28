import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FaSignOutAlt } from 'react-icons/fa';
import { useUser } from '../../context/usercontext';

const ProfileButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();
  const token = localStorage.getItem('token');

  const handlecheck = () => {
    if (token) {
      navigate('/profile');
    } else {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (token) {
    if (location.pathname === '/profile') {
      return (
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 bg-brand-800 text-white px-4 py-2 rounded-full font-medium hover:bg-brand-900 transition-all text-xs uppercase tracking-wider mr-2 md:mr-4 shadow-sm"
          title="Logout"
        >
          <FaSignOutAlt className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      );
    }

    const avatarSrc = user?.avatar || '/chef.jpg';
    const displayName = user?.username || 'Chef';

    return (
      <button
        onClick={handlecheck}
        className="flex items-center mr-4 focus:outline-none group"
        title={`View Profile (${displayName})`}
      >
        <img
          src={avatarSrc}
          alt={displayName}
          className="rounded-full h-11 w-11 object-cover border-2 border-brand-200 group-hover:border-primary transition-all shadow-sm"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=c5b497&color=fff`;
          }}
        />
      </button>
    );
  }
  // Not logged in – show Sign In link
  return (
    <Link
      to="/login"
      className="flex items-center mr-4 text-brand-600 hover:text-primary font-medium text-sm uppercase tracking-wider"
    >
      Sign In
    </Link>
  );
};

export default ProfileButton;