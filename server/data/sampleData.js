// ============================================================
// StudyAI - Day 1: Data Models & Core Utility Functions
// ============================================================

/**
 * Student Data Model
 * Represents a student enrolled in StudyAI.
 */
const student = {
  id: "stu_001",
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: new Date(2026, 10, 15), // November 15, 2026
};

/**
 * Tasks Data Model
 * Sample study tasks for Alice.
 * Status distribution: 2 pending, 2 completed, 1 in-progress (5 total).
 */
const tasks = [
  {
    id: 1,
    title: "Practice JavaScript Array Methods (map, filter, reduce)",
    subject: "JavaScript",
    status: "pending",
    priority: "high",
    dueDate: new Date(2026, 11, 1), // December 1, 2026 (overdue)
  },
  {
    id: 2,
    title: "Build Reusable Button Component in React",
    subject: "React",
    status: "in-progress",
    priority: "high",
    dueDate: new Date(2026, 11, 2), // December 2, 2026 (overdue)
  },
  {
    id: 3,
    title: "Read Node.js Event Loop Documentation",
    subject: "Node.js",
    status: "completed",
    priority: "medium",
    dueDate: new Date(2026, 10, 28), // November 28, 2026 (past, but completed)
  },
  {
    id: 4,
    title: "Complete ES6 Modules Quiz",
    subject: "JavaScript",
    status: "completed",
    priority: "low",
    dueDate: new Date(2026, 11, 4), // December 4, 2026
  },
  {
    id: 5,
    title: "Set Up First HTTP Server with Node.js",
    subject: "Node.js",
    status: "pending",
    priority: "medium",
    dueDate: new Date(2026, 11, 8), // December 8, 2026
  },
];

/**
 * Filters tasks by their status.
 * @param {Array} taskList - Array of task objects.
 * @param {string} status - Target status ("pending", "completed", or "in-progress").
 * @returns {Array} Tasks matching the given status.
 */
const getTasksByStatus = (taskList, status) => {
  // Return an empty array if input is not an array or is empty
  if (!Array.isArray(taskList) || taskList.length === 0) {
    return [];
  }

  return taskList.filter((task) => task.status === status);
};

/**
 * Generates a formatted summary report for a student and their tasks.
 * @param {Object} studentProfile - The student object.
 * @param {Array} taskList - Array of task objects.
 * @returns {string} Formatted multi-line summary string.
 */
const getStudentSummary = (studentProfile, taskList) => {
  const validTasks = Array.isArray(taskList) ? taskList : [];

  // Calculate task counts dynamically using getTasksByStatus
  const totalTasks = validTasks.length;
  const pendingCount = getTasksByStatus(validTasks, "pending").length;
  const completedCount = getTasksByStatus(validTasks, "completed").length;
  const inProgressCount = getTasksByStatus(validTasks, "in-progress").length;

  const formattedSubjects = studentProfile.enrolledSubjects.join(", ");

  return `Student: ${studentProfile.name} (${studentProfile.email})
Enrolled in: ${formattedSubjects}
Total Tasks: ${totalTasks} | Pending: ${pendingCount} | Completed: ${completedCount} | In-Progress: ${inProgressCount}`;
};

/**
 * Finds all tasks that are past their due date and not yet completed.
 * Compares dates at midnight local time to ignore time-of-day differences.
 * @param {Array} taskList - Array of task objects.
 * @returns {Array} Array of overdue task objects.
 */
const getOverdueTasks = (taskList) => {
  if (!Array.isArray(taskList) || taskList.length === 0) {
    return [];
  }

  // Normalize today's date to midnight (00:00:00.000)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return taskList.filter((task) => {
    // Exclude tasks that are already completed
    if (task.status === "completed") {
      return false;
    }

    // Normalize the task's due date to midnight before comparing
    const taskDueDate = new Date(task.dueDate);
    taskDueDate.setHours(0, 0, 0, 0);

    return taskDueDate < today;
  });
};

// Export data models and helper functions using ES Modules
export {
  student,
  tasks,
  getTasksByStatus,
  getStudentSummary,
  getOverdueTasks,
};

// ============================================================
// Manual Verification & Console Tests
// ============================================================

console.log("=== 1. Student Profile ===");
console.log(student);

console.log("\n=== 2. All Tasks ===");
console.log(tasks);

const pendingTasks = getTasksByStatus(tasks, "pending");
console.log("\n=== 3. Pending Tasks ===");
console.log(pendingTasks);

const completedTasks = getTasksByStatus(tasks, "completed");
console.log("\n=== 4. Completed Tasks ===");
console.log(completedTasks);

const inProgressTasks = getTasksByStatus(tasks, "in-progress");
console.log("\n=== 5. In-Progress Tasks ===");
console.log(inProgressTasks);

console.log("\n=== 6. Student Summary ===");
console.log(getStudentSummary(student, tasks));

const overdueTasks = getOverdueTasks(tasks);
console.log("\n=== 7. Overdue Tasks ===");
console.log(overdueTasks);
console.log(
  "Overdue Task Titles:",
  overdueTasks.map((task) => `${task.title} (Due: ${task.dueDate.toDateString()})`)
);
