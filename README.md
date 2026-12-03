# StudyAI – AI-Powered Student Productivity Platform (Day 1)

Welcome to **StudyAI**! This repository contains the Day 1 foundation for an AI-powered student productivity platform built with modern JavaScript (ES Modules) and Node.js.

In Day 1, we set up the initial project structure, define the core **Student** and **Task** data models, and implement clean utility functions for filtering tasks, generating a student progress summary, and detecting overdue tasks.

---

## Project Folder Structure

```text
studyai/
├── client/                  # Reserved for future frontend development
├── server/
│   └── data/
│       └── sampleData.js    # Student & task data models, utility functions, and tests
├── package.json             # Enables ES Modules ("type": "module") and start script
└── README.md                # Project documentation
```

---

## Data Models

### 1. Student Data Model (`student`)
Represents a student profile in StudyAI:

| Property           | Type       | Description                                      |
| ------------------ | ---------- | ------------------------------------------------ |
| `id`               | `string`   | Unique identifier for the student (`"stu_001"`)  |
| `name`             | `string`   | Student's name (`"Alice"`)                       |
| `email`            | `string`   | Student's email (`"alice@example.com"`)          |
| `enrolledSubjects` | `string[]` | List of enrolled subjects (`["JavaScript", "React", "Node.js"]`) |
| `createdAt`        | `Date`     | Account creation date as a JavaScript `Date`     |

### 2. Tasks Data Model (`tasks`)
An array of 5 sample study task objects (2 pending, 2 completed, 1 in-progress). Each task contains:

| Property   | Type     | Description                                                        |
| ---------- | -------- | ------------------------------------------------------------------ |
| `id`       | `number` | Unique numeric ID for the task                                     |
| `title`    | `string` | Short description of the study task                                |
| `subject`  | `string` | Related subject (e.g., `"JavaScript"`, `"React"`, `"Node.js"`)     |
| `status`   | `string` | Task status: `"pending"`, `"completed"`, or `"in-progress"`        |
| `priority` | `string` | Priority level: `"high"`, `"medium"`, or `"low"`                   |
| `dueDate`  | `Date`   | Target completion date as a JavaScript `Date`                      |

---

## Utility Functions

All functions are implemented and exported from `server/data/sampleData.js`:

1. **`getTasksByStatus(tasks, status)`**
   - Accepts a `tasks` array and a `status` string.
   - Uses `.filter()` with strict equality (`===`) to return only tasks matching that status.
   - Safely returns `[]` if the input array is empty or invalid.

2. **`getStudentSummary(student, tasks)`**
   - Dynamically calculates total, pending, completed, and in-progress task counts using `getTasksByStatus()`.
   - Formats the student's name, email, enrolled subjects, and task breakdown using template literals.
   - Example output:
     ```text
     Student: Alice (alice@example.com)
     Enrolled in: JavaScript, React, Node.js
     Total Tasks: 5 | Pending: 2 | Completed: 2 | In-Progress: 1
     ```

3. **`getOverdueTasks(tasks)`**
   - Uses `new Date()` to get the current date and normalizes both today's date and each task's `dueDate` to midnight (`00:00:00.000`) so time-of-day differences do not affect comparisons.
   - Excludes tasks whose status is `"completed"`.
   - Returns all remaining tasks whose due date is strictly before today.

---

## How to Run the Project

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended; ES Modules enabled via `package.json`)

### Execute the Script
From the root `StudyAI` directory, run either:

```bash
node server/data/sampleData.js
```

or using npm:

```bash
npm start
```

This runs the console tests at the bottom of `server/data/sampleData.js` and prints the student object, full tasks array, filtered tasks by status, student summary, and overdue tasks.
