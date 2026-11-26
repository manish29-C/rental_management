import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiHome, FiChevronLeft, FiChevronRight, FiLogOut, FiBell } from 'react-icons/fi';
import { logout } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const DashboardLayout = ({ children, navItems, title }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 fixed top-0 left-0 h-full z-40`}>
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 bg-gradient-brand rounded-lg flex items-center justify-center flex-shrink-0">
            <FiHome className="text-white" size={18} />
          </div>
          {!collapsed && (
            <span className="font-bold text-lg gradient-text">Escape Rentals</span>
          )}
        </div>

        {/* Profile */}
        {!collapsed && (
          <div className="px-4 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="Profile" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 bg-gradient-brand rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-sm">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-500 truncate">{user?.role?.replace('ROLE_', '')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''} ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? item.label : ''}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {!collapsed && <span className="text-sm">{item.label}</span>}
                {!collapsed && item.badge ? (
                  <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="border-t border-gray-100 px-3 py-3 space-y-1">
          <Link to="/" className={`sidebar-link ${collapsed ? 'justify-center' : ''}`} title="Home">
            <FiHome size={18} className="flex-shrink-0" />
            {!collapsed && <span className="text-sm">Back to Site</span>}
          </Link>
          <button onClick={handleLogout} className={`sidebar-link text-red-500 hover:text-red-600 hover:bg-red-50 w-full ${collapsed ? 'justify-center' : ''}`}>
            <FiLogOut size={18} className="flex-shrink-0" />
            {!collapsed && <span className="text-sm">Log Out</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow"
        >
          {collapsed ? <FiChevronRight size={14} /> : <FiChevronLeft size={14} />}
        </button>
      </aside>

      {/* Main content */}
      <main className={`flex-1 ${collapsed ? 'ml-16' : 'ml-64'} transition-all duration-300`}>
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <h1 className="page-title">{title}</h1>
          <div className="flex items-center gap-3">
            <Link to="." className="relative">
              <FiBell className="text-gray-500 hover:text-gray-700" size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="p-6 animate-fadeIn">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
