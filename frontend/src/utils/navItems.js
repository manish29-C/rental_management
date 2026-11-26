import {
  FiHome, FiUser, FiCalendar, FiCreditCard, FiHeart, FiStar, FiBell,
  FiPlusCircle, FiUsers, FiShield, FiGrid, FiMessageSquare, FiFlag
} from 'react-icons/fi';

export const userNavItems = [
  { label: 'Overview', href: '/dashboard', icon: FiHome },
  { label: 'My Profile', href: '/dashboard/profile', icon: FiUser },
  { label: 'My Bookings', href: '/dashboard/bookings', icon: FiCalendar },
  { label: 'Payments', href: '/dashboard/payments', icon: FiCreditCard },
  { label: 'Wishlist', href: '/dashboard/wishlist', icon: FiHeart },
  { label: 'My Reviews', href: '/dashboard/reviews', icon: FiStar },
  { label: 'Notifications', href: '/dashboard/notifications', icon: FiBell },
];

export const hostNavItems = [
  { label: 'Overview', href: '/host', icon: FiHome },
  { label: 'My Properties', href: '/host/properties', icon: FiGrid },
  { label: 'Add Property', href: '/host/properties/new', icon: FiPlusCircle },
  { label: 'Bookings', href: '/host/bookings', icon: FiCalendar },
  { label: 'Reviews', href: '/host/reviews', icon: FiStar },
  { label: 'Notifications', href: '/host/notifications', icon: FiBell },
];

export const adminNavItems = [
  { label: 'Overview', href: '/admin', icon: FiHome },
  { label: 'Users & Hosts', href: '/admin/users', icon: FiUsers },
  { label: 'Properties', href: '/admin/properties', icon: FiGrid },
  { label: 'Bookings', href: '/admin/bookings', icon: FiCalendar },
  { label: 'Categories & Amenities', href: '/admin/categories', icon: FiShield },
  { label: 'Reviews', href: '/admin/reviews', icon: FiStar },
  { label: 'Reports', href: '/admin/reports', icon: FiFlag },
  { label: 'Contact Messages', href: '/admin/messages', icon: FiMessageSquare },
  { label: 'Notifications', href: '/admin/notifications', icon: FiBell },
];
