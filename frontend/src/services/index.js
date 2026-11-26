import api from './api';

// Auth Services
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyOtp: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
  resendOtp: (email) => api.post('/auth/resend-otp', { email }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

// User Services
export const userService = {
  getMyProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  uploadProfileImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/users/me/profile-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  changePassword: (data) => api.post('/users/me/change-password', data),
  updateBookingConfirmationType: (type) => api.put('/users/me/booking-confirmation-type', { type }),
  
  // Admin
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  toggleUserStatus: (id) => api.put(`/users/${id}/toggle-status`),
  getAdminStats: () => api.get('/users/admin/stats'),
};

// Property Services
export const propertyService = {
  getAll: (params) => api.get('/properties', { params }),
  getById: (id) => api.get(`/properties/${id}`),
  getMyProperties: (params) => api.get('/properties/host/my-properties', { params }),
  getAllAdmin: (params) => api.get('/properties/admin/all', { params }),
  getAllPropertiesAdmin: (params) => api.get('/properties/admin/all', { params }),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
  uploadImages: (id, files) => {
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));
    return api.post(`/properties/${id}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  deleteImage: (propertyId, imageId) => api.delete(`/properties/${propertyId}/images/${imageId}`),
  approveProperty: (id) => api.put(`/properties/${id}/approve`),
  rejectProperty: (id, data) => api.put(`/properties/${id}/reject`, data),
  approve: (id, note) => api.put(`/properties/${id}/approve`, { note }),
  reject: (id, note) => api.put(`/properties/${id}/reject`, { note }),
};

// Booking Services
export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getHostBookings: (params) => api.get('/bookings/host/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  approve: (id) => api.put(`/bookings/${id}/approve`),
  reject: (id, reason) => api.put(`/bookings/${id}/reject`, { reason }),
  cancel: (id, reason) => api.put(`/bookings/${id}/cancel`, { reason }),
  getAllAdmin: (params) => api.get('/bookings/admin/all', { params }),
};

// Payment Services
export const paymentService = {
  createOrder: (bookingId) => api.post(`/payments/create-order/${bookingId}`),
  verify: (data) => api.post('/payments/verify', data),
  getMyPayments: (params) => api.get('/payments/my-payments', { params }),
};

// Review Services
export const reviewService = {
  getPropertyReviews: (propertyId, params) => api.get(`/reviews/property/${propertyId}`, { params }),
  create: (data) => api.post('/reviews', data),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
  getAllAdmin: (params) => api.get('/reviews/admin/all', { params }),
  addHostReply: (id, reply) => api.post(`/reviews/${id}/host-reply`, { reply }),
  moderate: (id, data) => api.put(`/reviews/${id}/moderate`, data),
  moderateReview: (id, data) => api.put(`/reviews/${id}/moderate`, data),
  addComment: (reviewId, content) => api.post(`/reviews/${reviewId}/comments`, { content }),
  addCommentReply: (commentId, content) => api.post(`/reviews/comments/${commentId}/replies`, { content }),
};

// Wishlist Services
export const wishlistService = {
  getWishlist: () => api.get('/wishlist'),
  add: (propertyId) => api.post(`/wishlist/${propertyId}`),
  remove: (propertyId) => api.delete(`/wishlist/${propertyId}`),
  check: (propertyId) => api.get(`/wishlist/${propertyId}/check`),
};

// Notification Services
export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
};

// Report Services
export const reportService = {
  create: (data) => api.post('/reports', data),
  getAll: (params) => api.get('/reports', { params }),
  getAllReports: (params) => api.get('/reports', { params }),
  resolve: (id, data) => api.put(`/reports/${id}/resolve`, data),
  resolveReport: (id, data) => api.put(`/reports/${id}/resolve`, data),
  dismiss: (id, data) => api.put(`/reports/${id}/dismiss`, data),
  dismissReport: (id, data) => api.put(`/reports/${id}/dismiss`, data),
};

// Category & Amenity Services
export const categoryService = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const amenityService = {
  getAll: () => api.get('/amenities'),
  create: (data) => api.post('/amenities', data),
  update: (id, data) => api.put(`/amenities/${id}`, data),
  delete: (id) => api.delete(`/amenities/${id}`),
};

// Contact Services
export const contactService = {
  submit: (data) => api.post('/contact', data),
  getAll: (params) => api.get('/contact/messages', { params }),
};
