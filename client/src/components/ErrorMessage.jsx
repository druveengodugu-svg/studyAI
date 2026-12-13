const ErrorMessage = ({ error, message, onRetry }) => {
  const displayMessage =
    message ||
    error?.message ||
    (typeof error === "string" && error.trim() !== "" ? error : "") ||
    "Something went wrong. Please try again.";

  return (
    <div className="error-state" role="alert">
      <div className="error-state-body">
        <strong className="error-state-title">Unable to load data</strong>
        <p className="error-state-text">{displayMessage}</p>
      </div>
      {typeof onRetry === "function" ? (
        <button type="button" className="retry-btn" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
};

export default ErrorMessage;
