import { useEffect, useState } from "react";
import {
  MAX_TITLE_LENGTH,
  VALID_PRIORITIES,
  VALID_STATUSES,
  validateTaskFields,
} from "./AddTaskForm.jsx";

const EditTaskForm = ({ task, onUpdateTask, onCancel }) => {
  const [title, setTitle] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [priority, setPriority] = useState(task?.priority ?? "Medium");
  const [status, setStatus] = useState(task?.status ?? "Pending");
  const [errors, setErrors] = useState({
    title: "",
    subject: "",
    priority: "",
    status: "",
  });

  // Sync controlled fields if the user selects a different task to edit
  useEffect(() => {
    setTitle(task?.title ?? "");
    setSubject(task?.subject ?? "");
    setPriority(task?.priority ?? "Medium");
    setStatus(task?.status ?? "Pending");
    setErrors({ title: "", subject: "", priority: "", status: "" });
  }, [task]);

  const handleTitleChange = (event) => {
    const nextTitle = event.target.value;
    setTitle(nextTitle);

    if (errors.title) {
      const trimmed = nextTitle.trim();
      if (trimmed !== "" && trimmed.length <= MAX_TITLE_LENGTH) {
        setErrors((prev) => ({ ...prev, title: "" }));
      } else if (trimmed.length > MAX_TITLE_LENGTH) {
        setErrors((prev) => ({
          ...prev,
          title: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
        }));
      }
    }
  };

  const handleSubjectChange = (event) => {
    const nextSubject = event.target.value;
    setSubject(nextSubject);

    if (errors.subject && nextSubject.trim() !== "") {
      setErrors((prev) => ({ ...prev, subject: "" }));
    }
  };

  const handlePriorityChange = (event) => {
    const nextPriority = event.target.value;
    setPriority(nextPriority);

    if (errors.priority && VALID_PRIORITIES.includes(nextPriority)) {
      setErrors((prev) => ({ ...prev, priority: "" }));
    }
  };

  const handleStatusChange = (event) => {
    const nextStatus = event.target.value;
    setStatus(nextStatus);

    if (errors.status && VALID_STATUSES.includes(nextStatus)) {
      setErrors((prev) => ({ ...prev, status: "" }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const {
      errors: validationErrors,
      isValid,
      trimmedTitle,
      trimmedSubject,
    } = validateTaskFields({ title, subject, priority, status });

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    // Preserve task ID and all existing properties immutably
    onUpdateTask({
      ...task,
      title: trimmedTitle,
      subject: trimmedSubject,
      priority,
      status,
    });
  };

  return (
    <section className="edit-task-section" aria-label="Edit task">
      <h2 className="section-title">Edit Study Task</h2>

      <form className="edit-task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row edit-form-row">
          <div className="form-field">
            <label htmlFor="edit-task-title">Title</label>
            <input
              id="edit-task-title"
              type="text"
              value={title}
              onChange={handleTitleChange}
              aria-invalid={errors.title !== ""}
            />
            {errors.title ? (
              <p className="field-error" role="alert">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor="edit-task-subject">Subject</label>
            <input
              id="edit-task-subject"
              type="text"
              value={subject}
              onChange={handleSubjectChange}
              aria-invalid={errors.subject !== ""}
            />
            {errors.subject ? (
              <p className="field-error" role="alert">
                {errors.subject}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor="edit-task-priority">Priority</label>
            <select
              id="edit-task-priority"
              value={priority}
              onChange={handlePriorityChange}
              aria-invalid={errors.priority !== ""}
            >
              {VALID_PRIORITIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.priority ? (
              <p className="field-error" role="alert">
                {errors.priority}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor="edit-task-status">Status</label>
            <select
              id="edit-task-status"
              value={status}
              onChange={handleStatusChange}
              aria-invalid={errors.status !== ""}
            >
              {VALID_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.status ? (
              <p className="field-error" role="alert">
                {errors.status}
              </p>
            ) : null}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn">
            Save Changes
          </button>
          <button type="button" className="cancel-btn" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
};

export default EditTaskForm;
