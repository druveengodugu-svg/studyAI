import { useState } from "react";

const AddTaskForm = ({ onAddTask }) => {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    if (trimmedTitle === "") {
      setValidationError("Please enter a task title.");
      return;
    }

    if (trimmedSubject === "") {
      setValidationError("Please enter a subject.");
      return;
    }

    onAddTask({
      title: trimmedTitle,
      subject: trimmedSubject,
      priority,
    });

    // Reset all controlled inputs after successful submission
    setTitle("");
    setSubject("");
    setPriority("Medium");
    setValidationError("");
  };

  return (
    <section className="add-task-section" aria-label="Add new task">
      <h2 className="section-title">Add New Study Task</h2>

      <form className="add-task-form" onSubmit={handleSubmit} noValidate>
        {validationError ? (
          <p className="form-error" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="task-title">Task Title</label>
            <input
              id="task-title"
              type="text"
              placeholder="e.g., Complete React Assignment"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="task-subject">Subject</label>
            <input
              id="task-subject"
              type="text"
              placeholder="e.g., React"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <button type="submit" className="submit-btn">
          Add Task
        </button>
      </form>
    </section>
  );
};

export default AddTaskForm;
