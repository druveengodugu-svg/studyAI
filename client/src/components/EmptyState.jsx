const EmptyState = ({
  title = "No tasks available",
  description = "You haven't created any tasks yet.",
  actionLabel,
  onAction,
}) => {
  return (
    <div className="empty-state-card">
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>
      {actionLabel && typeof onAction === "function" ? (
        <button type="button" className="submit-btn" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
};

export default EmptyState;
