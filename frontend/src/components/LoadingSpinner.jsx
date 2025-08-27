import React from 'react';
import './LoadingSpinner.css';

/**
 * Reusable loading spinner component with different sizes and variants
 * @param {Object} props
 * @param {string} props.size - Size of spinner: 'small', 'medium', 'large'
 * @param {string} props.variant - Variant: 'primary', 'secondary', 'white'
 * @param {string} props.message - Optional loading message
 * @param {boolean} props.overlay - Whether to show as full-screen overlay
 */
const LoadingSpinner = ({ 
  size = 'medium', 
  variant = 'primary', 
  message = '', 
  overlay = false 
}) => {
  const spinnerClass = `loading-spinner ${size} ${variant}`;
  
  const spinner = (
    <div className={spinnerClass}>
      <div className="loading-spinner__circle">
        <div className="loading-spinner__inner"></div>
      </div>
      {message && (
        <div className="loading-spinner__message">
          {message}
        </div>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="loading-spinner__overlay">
        {spinner}
      </div>
    );
  }

  return spinner;
};

/**
 * Skeleton loader for content placeholders
 */
export const SkeletonLoader = ({ width = '100%', height = '20px', className = '' }) => (
  <div 
    className={`skeleton-loader ${className}`}
    style={{ width, height }}
  />
);

/**
 * Card skeleton for agent/task cards
 */
export const CardSkeleton = () => (
  <div className="card-skeleton">
    <div className="card-skeleton__header">
      <SkeletonLoader width="60%" height="24px" />
      <SkeletonLoader width="40%" height="16px" />
    </div>
    <div className="card-skeleton__body">
      <SkeletonLoader width="100%" height="16px" />
      <SkeletonLoader width="80%" height="16px" />
      <SkeletonLoader width="90%" height="16px" />
    </div>
    <div className="card-skeleton__footer">
      <SkeletonLoader width="30%" height="32px" />
      <SkeletonLoader width="25%" height="32px" />
    </div>
  </div>
);

/**
 * Table skeleton for data tables
 */
export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="table-skeleton">
    <div className="table-skeleton__header">
      {Array.from({ length: columns }).map((_, index) => (
        <SkeletonLoader key={index} width="80%" height="20px" />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="table-skeleton__row">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <SkeletonLoader key={colIndex} width="90%" height="16px" />
        ))}
      </div>
    ))}
  </div>
);

export default LoadingSpinner;
