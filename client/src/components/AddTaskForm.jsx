import { useState } from "react";

const VALID_PRIORITIES = ["High", "Medium", "Low"];
const VALID_STATUSES = ["Pending", "In-Progress", "Completed"];
const MAX_TITLE_LENGTH = 100;

/**
 * Validates task form fields and returns per-field error messages.
 * Shared by AddTaskForm and EditTaskForm to avoid duplicating rules.
 */
const validateTaskFields = ({ title = "", subject = "", priority = "Medium", status }) => {
  const trimmedTitle = title.trim();
  const trimmedSubject = subject.trim();
  const errors = {
    title: "",
    subject: "",
    priority: "",
    status: "",
  };

  if (trimmedTitle === "") {
    errors.title = "Title is required.";
  } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }

  if (trimmedSubject === "") {
    errors.subject = "Subject is required.";
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    errors.priority = "Priority must be High, Medium, or Low.";
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.status = "Status must be Pending, In-Progress, or Completed.";
  }

  const isValid =
    errors.title === "" &&
    errors.subject === "" &&
    errors.priority === "" &&
    errors.status === "";

  return { errors, isValid, trimmedTitle, trimmedSubject };
};

const AddTaskForm = ({ onAddTask }) => {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState({ title: "", subject: "", priority: "" });
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleTitleChange = (event) => {
    const nextTitle = event.target.value;
    setTitle(nextTitle);
    setSubmitError("");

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
    setSubmitError("");

    if (errors.subject && nextSubject.trim() !== "") {
      setErrors((prev) => ({ ...prev, subject: "" }));
    }
  };

  const handlePriorityChange = (event) => {
    const nextPriority = event.target.value;
    setPriority(nextPriority);
    setSubmitError("");

    if (errors.priority && VALID_PRIORITIES.includes(nextPriority)) {
      setErrors((prev) => ({ ...prev, priority: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const {
      errors: validationErrors,
      isValid,
      trimmedTitle,
      trimmedSubject,
    } = validateTaskFields({ title, subject, priority });

    if (!isValid) {
      setErrors({
        title: validationErrors.title,
        subject: validationErrors.subject,
        priority: validationErrors.priority,
      });
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      await onAddTask({
        title: trimmedTitle,
        subject: trimmedSubject,
        priority,
        ...(dueDate ? { dueDate } : {}),
      });

      // Clear inputs and errors after successful creation
      setTitle("");
      setSubject("");
      setPriority("Medium");
      setDueDate("");
      setErrors({ title: "", subject: "", priority: "" });
    } catch (err) {
      setSubmitError(err?.serverMessage || err?.message || "Failed to add task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="add-task-section" aria-label="Add new task">
      <h2 className="section-title">Add New Study Task</h2>

      {submitError ? (
        <p className="auth-error-banner" role="alert">
          {submitError}
        </p>
      ) : null}

      <form className="add-task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row edit-form-row">
          <div className="form-field">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              type="text"
              placeholder="Enter task title"
              value={title}
              disabled={submitting}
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
            <label htmlFor="task-subject">Subject</label>
            <input
              id="task-subject"
              type="text"
              placeholder="Enter subject"
              value={subject}
              disabled={submitting}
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
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              disabled={submitting}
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
            <label htmlFor="task-due-date">Due Date (optional)</label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              disabled={submitting}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? "Adding..." : "Add Task"}
        </button>
      </form>
    </section>
  );
};

export { VALID_PRIORITIES, VALID_STATUSES, MAX_TITLE_LENGTH, validateTaskFields };
export default AddTaskForm;
