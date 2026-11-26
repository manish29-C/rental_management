import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiHome, FiBell, FiUser, FiLogOut, FiMenu, FiX, FiSearch, FiHeart } from 'react-icons/fi';
import { logout } from '../../store/slices/authSlice';
import { notificationService } from '../../services';
import { setUnreadCount } from '../../store/slices/notificationSlice';
import toast from 'react-hot-toast';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      notificationService.getUnreadCount()
        .then(res => dispatch(setUnreadCount(res.data.data)))
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardLink = () => {
    if (user?.role === 'ROLE_ADMIN') return '/admin';
    if (user?.role === 'ROLE_HOST') return '/host';
    return '/dashboard';
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white shadow-md' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-brand rounded-lg flex items-center justify-center">
              <FiHome className="text-white" size={18} />
            </div>
            <span className={`font-bold text-xl ${scrolled ? 'gradient-text' : 'text-white'}`}>
              Escape Rentals
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/properties" className={`font-medium hover:opacity-80 transition-opacity ${scrolled ? 'text-gray-700' : 'text-white'}`}>
              Browse Properties
            </Link>
            <Link to="/contact" className={`font-medium hover:opacity-80 transition-opacity ${scrolled ? 'text-gray-700' : 'text-white'}`}>
              Contact
            </Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Link to={`${getDashboardLink()}/notifications`} className="relative">
                  <FiBell className={`${scrolled ? 'text-gray-600' : 'text-white'} hover:opacity-70`} size={22} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Wishlist (Users only) */}
                {user?.role === 'ROLE_USER' && (
                  <Link to="/dashboard/wishlist">
                    <FiHeart className={`${scrolled ? 'text-gray-600' : 'text-white'} hover:opacity-70`} size={22} />
                  </Link>
                )}

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt="Profile" className="w-9 h-9 rounded-full object-cover border-2 border-white" />
                    ) : (
                      <div className="w-9 h-9 bg-gradient-brand rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </span>
                      </div>
                    )}
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-900 text-sm">{user?.firstName} {user?.lastName}</p>
                        <p className="text-gray-500 text-xs">{user?.email}</p>
                        <span className="text-xs text-brand-blue font-medium">{user?.role?.replace('ROLE_', '')}</span>
                      </div>
                      <Link to={getDashboardLink()} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserMenuOpen(false)}>
                        <FiUser size={16} /> Dashboard
                      </Link>
                      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full">
                        <FiLogOut size={16} /> Log Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={`font-medium hover:opacity-80 ${scrolled ? 'text-gray-700' : 'text-white'}`}>
                  Log In
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
            {menuOpen ? (
              <FiX className={scrolled ? 'text-gray-700' : 'text-white'} size={24} />
            ) : (
              <FiMenu className={scrolled ? 'text-gray-700' : 'text-white'} size={24} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-xl border-t border-gray-100 animate-fadeIn">
          <div className="px-4 py-4 space-y-3">
            <Link to="/properties" className="block py-2 text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Browse Properties</Link>
            <Link to="/contact" className="block py-2 text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Contact</Link>
            {isAuthenticated ? (
              <>
                <Link to={getDashboardLink()} className="block py-2 text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <button onClick={handleLogout} className="block w-full text-left py-2 text-red-600 font-medium">Log Out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Log In</Link>
                <Link to="/register" className="btn-primary block text-center" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
