import React from 'react';

const EmptyState = ({ icon: Icon, title, description, message, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    {Icon && <Icon className="text-gray-300 mb-4" size={64} />}
    <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
    <p className="text-gray-500 mb-6 max-w-sm">{message || description}</p>
    {action && action}
  </div>
);

export default EmptyState;
