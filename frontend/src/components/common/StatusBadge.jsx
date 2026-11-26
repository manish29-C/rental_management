import React from 'react';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    // Booking statuses
    PENDING: 'badge-warning',
    CONFIRMED: 'badge-success',
    REJECTED: 'badge-danger',
    CANCELLED: 'badge-gray',
    COMPLETED: 'badge-info',
    // Property statuses
    PENDING_APPROVAL: 'badge-warning',
    APPROVED: 'badge-success',
    SUSPENDED: 'badge-danger',
    // Payment statuses
    SUCCESS: 'badge-success',
    FAILED: 'badge-danger',
    REFUNDED: 'badge-info',
    // Report statuses
    UNDER_REVIEW: 'badge-warning',
    RESOLVED: 'badge-success',
    DISMISSED: 'badge-gray',
    // User statuses
    ACTIVE: 'badge-success',
    INACTIVE: 'badge-danger',
  };

  const className = statusConfig[status] || 'badge-gray';
  const displayText = status?.replace('_', ' ') || 'UNKNOWN';

  return <span className={className}>{displayText}</span>;
};

export default StatusBadge;
