import React from 'react';
import { FiStar } from 'react-icons/fi';
import { FaStar, FaStarHalfAlt } from 'react-icons/fa';

const StarRating = ({ rating = 0, max = 5, size = 'sm', interactive = false, onRate }) => {
  const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl' };

  return (
    <div className={`flex items-center gap-0.5 ${sizes[size]}`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        return (
          <span
            key={i}
            onClick={() => interactive && onRate && onRate(i + 1)}
            className={interactive ? 'cursor-pointer' : ''}
          >
            {filled ? (
              <FaStar className="text-yellow-400" />
            ) : half ? (
              <FaStarHalfAlt className="text-yellow-400" />
            ) : (
              <FiStar className="text-gray-300" />
            )}
          </span>
        );
      })}
    </div>
  );
};

export default StarRating;
