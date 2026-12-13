const LoadingSpinner = ({ message = "Loading tasks..." }) => {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <p className="loading-message">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
