import { useState, useEffect } from 'react';
import { FaSpinner, FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';

// Loading Spinner Component
export const LoadingSpinner = ({ size = 'md', message = 'Loading...', className = '' }) => {
  const sizeClass = {
    sm: 'spinner-border-sm',
    md: '',
    lg: 'spinner-border-lg'
  }[size];

  return (
    <div className={`d-flex flex-column align-items-center justify-content-center py-4 ${className}`}>
      <div className={`spinner-border text-primary ${sizeClass}`} role="status">
        <span className="visually-hidden">{message}</span>
      </div>
      {message && <p className="text-muted mt-2 mb-0">{message}</p>}
    </div>
  );
};

// Error Message Component
export const ErrorMessage = ({ 
  message = 'An error occurred', 
  onRetry = null, 
  retryText = 'Try Again',
  type = 'error' // error, warning, info, success
}) => {
  const alertClass = {
    error: 'alert-danger',
    warning: 'alert-warning',
    info: 'alert-info',
    success: 'alert-success'
  }[type];

  const Icon = {
    error: FaExclamationTriangle,
    warning: FaExclamationTriangle,
    info: FaInfoCircle,
    success: FaCheckCircle
  }[type];

  return (
    <div className={`alert ${alertClass} d-flex align-items-center`}>
      <Icon className="me-2" />
      <div className="flex-grow-1">
        {message}
      </div>
      {onRetry && (
        <button 
          className={`btn btn-sm ms-3 ${type === 'error' ? 'btn-outline-danger' : 'btn-outline-secondary'}`}
          onClick={onRetry}
        >
          {retryText}
        </button>
      )}
    </div>
  );
};

// Empty State Component
export const EmptyState = ({ 
  icon: Icon = FaInfoCircle,
  title = 'No data found',
  message = 'There is nothing to display at the moment.',
  actionText = null,
  onAction = null,
  className = ''
}) => {
  return (
    <div className={`text-center py-5 ${className}`}>
      <Icon size={48} className="text-muted mb-3" />
      <h5 className="text-muted">{title}</h5>
      <p className="text-muted mb-3">{message}</p>
      {actionText && onAction && (
        <button className="btn btn-primary" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
};

// Page Loading Component
export const PageLoading = ({ message = 'Loading page...' }) => {
  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100">
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">{message}</span>
        </div>
        <p className="text-muted">{message}</p>
      </div>
    </div>
  );
};

// Button with Loading State
export const LoadingButton = ({ 
  loading = false, 
  children, 
  loadingText = 'Loading...', 
  disabled = false,
  className = 'btn btn-primary',
  ...props 
}) => {
  return (
    <button 
      className={className}
      disabled={loading || disabled}
      {...props}
    >
      {loading ? (
        <>
          <FaSpinner className="spinner-border spinner-border-sm me-2" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
};

// Auto-dismiss Alert
export const AutoDismissAlert = ({ 
  message, 
  type = 'info', 
  duration = 5000, 
  onDismiss = () => {} 
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  if (!visible) return null;

  const alertClass = {
    success: 'alert-success',
    error: 'alert-danger',
    warning: 'alert-warning',
    info: 'alert-info'
  }[type];

  return (
    <div className={`alert ${alertClass} alert-dismissible fade show`}>
      {message}
      <button 
        type="button" 
        className="btn-close" 
        onClick={() => {
          setVisible(false);
          onDismiss();
        }}
      ></button>
    </div>
  );
};

// Skeleton Loader
export const SkeletonLoader = ({ lines = 3, height = '1rem', className = '' }) => {
  return (
    <div className={`placeholder-glow ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div 
          key={i}
          className="placeholder col-12 mb-2"
          style={{ height }}
        ></div>
      ))}
    </div>
  );
};

// Card Skeleton
export const CardSkeleton = () => {
  return (
    <div className="card">
      <div className="card-body placeholder-glow">
        <div className="d-flex align-items-center mb-3">
          <div className="placeholder rounded-circle me-3" style={{ width: '40px', height: '40px' }}></div>
          <div className="flex-grow-1">
            <div className="placeholder col-6 mb-1"></div>
            <div className="placeholder col-4"></div>
          </div>
        </div>
        <div className="placeholder col-12 mb-2"></div>
        <div className="placeholder col-8 mb-2"></div>
        <div className="placeholder col-10"></div>
      </div>
    </div>
  );
};

export default {
  LoadingSpinner,
  ErrorMessage,
  EmptyState,
  PageLoading,
  LoadingButton,
  AutoDismissAlert,
  SkeletonLoader,
  CardSkeleton
};