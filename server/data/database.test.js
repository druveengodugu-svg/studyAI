// ============================================================
// StudyAI - Day 3: Database Demonstration & Unit Tests
// ============================================================

import assert from "node:assert/strict";
import { createDatabase } from "./database.js";
import { student as day1Student, tasks as day1Tasks } from "./sampleData.js";
import transforms from "../utils/transforms.js";

const { transformTask } = transforms;

/**
 * Builds normalized seed data from Day 1 sampleData using "task-001" style IDs.
 * @returns {{ student: Object, tasks: Array<Object> }} Seed dataset.
 */
const buildSeedData = () => ({
  student: {
    ...day1Student,
    enrolledSubjects: [...day1Student.enrolledSubjects],
    createdAt: new Date(day1Student.createdAt.getTime()),
  },
  tasks: day1Tasks.map((task) => ({
    ...task,
    id: `task-${String(task.id).padStart(3, "0")}`,
    dueDate: new Date(task.dueDate.getTime()),
  })),
});

// ============================================================
// Part 1: Dynamic Data Layer Output
// ============================================================

const demoSeed = buildSeedData();
const demoDb = createDatabase(demoSeed);

console.log("=== StudyAI Day 3: Data Layer Output ===\n");

console.log("1. Add Task\n");
console.log(`db.addTask({
  title: "Learn Arrays",
  subject: "JavaScript",
  priority: "high",
  status: "pending"
});\n`);
const addedTask = demoDb.addTask({
  title: "Learn Arrays",
  subject: "JavaScript",
  priority: "high",
  status: "pending",
});
console.log("Output:");
console.log(addedTask);

console.log("\n2. Get Task\n");
console.log('db.getTask("task-001");\n');
const fetchedTask = demoDb.getTask("task-001");
console.log("Output:");
console.log(fetchedTask);

console.log("\n3. Update Task\n");
console.log('db.updateTask("task-001", { status: "completed" });\n');
const updatedTask = demoDb.updateTask("task-001", { status: "completed" });
console.log("Output:");
console.log(updatedTask);

console.log("\n4. Filter Tasks\n");
console.log('db.getAllTasks({ status: "pending" });\n');
const filteredPending = demoDb.getAllTasks({ status: "pending" });
console.log("Output:");
console.log(filteredPending);

console.log("\n5. Sort Tasks\n");
console.log(`db.getAllTasks({
  sortBy: "priority",
  order: "asc"
});\n`);
const sortedByPriority = demoDb.getAllTasks({
  sortBy: "priority",
  order: "asc",
});
console.log("Output:");
console.log(sortedByPriority);

console.log("\n6. Delete Task\n");
console.log('db.deleteTask("task-006");\n');
const deletedTask = demoDb.deleteTask("task-006");
console.log("Output:");
console.log(deletedTask);

console.log("\n7. Transform Task\n");
console.log("transformTask(task);\n");
const transformedTask = transformTask(fetchedTask);
console.log("Output:");
console.log(transformedTask);

console.log("\n8. Task Statistics\n");
console.log("db.getStats();\n");
const currentStats = demoDb.getStats();
console.log("Output:");
console.log(currentStats);

console.log("\n=== Day 3 Execution Completed ===\n");

// ============================================================
// Part 2: Automated Database Tests (Node assert)
// ============================================================

let passedCount = 0;
let failedCount = 0;

const runTest = (testName, testFn) => {
  try {
    testFn();
    passedCount += 1;
  } catch (error) {
    failedCount += 1;
    console.error(`FAIL: ${testName} - ${error.message}`);
  }
};

// 1. Create an in-memory database
runTest("Create in-memory database", () => {
  const db = createDatabase(buildSeedData());
  assert.equal(typeof db.addTask, "function");
  assert.equal(typeof db.getTask, "function");
  assert.equal(typeof db.updateTask, "function");
  assert.equal(typeof db.deleteTask, "function");
  assert.equal(typeof db.getAllTasks, "function");
  assert.equal(typeof db.getStats, "function");
});

// 2. Add a new task
runTest("Add a new task", () => {
  const db = createDatabase(buildSeedData());
  const created = db.addTask({
    title: "Learn Arrays",
    subject: "JavaScript",
    priority: "high",
    status: "pending",
    dueDate: "2026-12-20",
  });
  assert.equal(created.title, "Learn Arrays");
  assert.equal(db.getAllTasks().length, 6);
});

// 3. Generate a unique task ID
runTest("Generate unique sequential task ID when omitted", () => {
  const db = createDatabase(buildSeedData());
  const firstAdded = db.addTask({
    title: "Practice Closures",
    subject: "JavaScript",
    priority: "medium",
    status: "pending",
  });
  const secondAdded = db.addTask({
    title: "Review React Hooks",
    subject: "React",
    priority: "low",
    status: "pending",
  });
  assert.equal(firstAdded.id, "task-006");
  assert.equal(secondAdded.id, "task-007");
});

// 4. Get a task by ID
runTest("Get a task by ID", () => {
  const db = createDatabase(buildSeedData());
  const task = db.getTask("task-002");
  assert.ok(task);
  assert.equal(task.id, "task-002");
  assert.equal(task.subject, "React");
});

// 5. Get a nonexistent task
runTest("Get a nonexistent task returns null", () => {
  const db = createDatabase(buildSeedData());
  assert.equal(db.getTask("task-999"), null);
  assert.equal(db.getTask(undefined), null);
});

// 6. Update a task
runTest("Update an existing task", () => {
  const db = createDatabase(buildSeedData());
  const updated = db.updateTask("task-001", { status: "completed", priority: "low" });
  assert.ok(updated);
  assert.equal(updated.status, "completed");
  assert.equal(updated.priority, "low");
  assert.equal(db.getTask("task-001").status, "completed");
  assert.equal(db.updateTask("task-999", { status: "completed" }), null);
});

// 7. Verify the original task was not mutated
runTest("Original task reference is not mutated on update or external edit", () => {
  const seed = buildSeedData();
  const db = createDatabase(seed);
  const beforeUpdate = db.getTask("task-001");
  db.updateTask("task-001", { status: "completed" });

  assert.equal(beforeUpdate.status, "pending");
  assert.equal(seed.tasks[0].status, "pending");

  // Mutating a returned copy must not affect internal database state
  beforeUpdate.title = "Corrupted Title";
  assert.notEqual(db.getTask("task-001").title, "Corrupted Title");
});

// 8. Delete a task
runTest("Delete a task by ID", () => {
  const db = createDatabase(buildSeedData());
  const deleted = db.deleteTask("task-003");
  assert.ok(deleted);
  assert.equal(deleted.id, "task-003");
  assert.equal(db.getTask("task-003"), null);
  assert.equal(db.getAllTasks().length, 4);
  assert.equal(db.deleteTask("task-999"), null);
});

// 9. Get all tasks
runTest("Get all tasks without options", () => {
  const db = createDatabase(buildSeedData());
  const all = db.getAllTasks();
  assert.equal(all.length, 5);
});

// 10. Filter tasks by status
runTest("Filter tasks by status", () => {
  const db = createDatabase(buildSeedData());
  const pending = db.getAllTasks({ status: "pending" });
  assert.equal(pending.length, 2);
  assert.ok(pending.every((t) => t.status === "pending"));
});

// 11. Filter tasks by priority
runTest("Filter tasks by priority", () => {
  const db = createDatabase(buildSeedData());
  const highPriority = db.getAllTasks({ priority: "high" });
  assert.equal(highPriority.length, 2);
  assert.ok(highPriority.every((t) => t.priority === "high"));
});

// 12. Filter tasks by subject
runTest("Filter tasks by subject", () => {
  const db = createDatabase(buildSeedData());
  const nodeTasks = db.getAllTasks({ subject: "Node.js" });
  assert.equal(nodeTasks.length, 2);
  assert.ok(nodeTasks.every((t) => t.subject === "Node.js"));
});

// 13. Sort tasks by priority
runTest("Sort tasks by priority ascending and descending", () => {
  const db = createDatabase(buildSeedData());
  const asc = db.getAllTasks({ sortBy: "priority", order: "asc" });
  assert.deepEqual(
    asc.map((t) => t.priority),
    ["high", "high", "medium", "medium", "low"]
  );

  const desc = db.getAllTasks({ sortBy: "priority", order: "desc" });
  assert.deepEqual(
    desc.map((t) => t.priority),
    ["low", "medium", "medium", "high", "high"]
  );
});

// 14. Sort tasks by dueDate
runTest("Sort tasks by dueDate", () => {
  const db = createDatabase(buildSeedData());
  const sorted = db.getAllTasks({ sortBy: "dueDate", order: "asc" });
  assert.deepEqual(
    sorted.map((t) => t.id),
    ["task-003", "task-001", "task-002", "task-004", "task-005"]
  );
});

// 15. Limit the number of returned tasks
runTest("Limit the number of returned tasks", () => {
  const db = createDatabase(buildSeedData());
  const limited = db.getAllTasks({ sortBy: "priority", order: "asc", limit: 2 });
  assert.equal(limited.length, 2);
});

// 16. Test empty database behavior
runTest("Empty database behavior", () => {
  const emptyDb = createDatabase();
  assert.deepEqual(emptyDb.getAllTasks(), []);
  assert.equal(emptyDb.getTask("task-001"), null);
  assert.equal(emptyDb.updateTask("task-001", { status: "completed" }), null);
  assert.equal(emptyDb.deleteTask("task-001"), null);
  assert.deepEqual(emptyDb.getStats(), {
    totalTasks: 0,
    tasksPerStatus: {},
    tasksPerPriority: {},
    completionRate: 0,
    mostActiveSubject: null,
  });

  const created = emptyDb.addTask({
    title: "First Empty DB Task",
    subject: "JavaScript",
    priority: "high",
    status: "pending",
  });
  assert.equal(created.id, "task-001");
});

// 17. Test getStats()
runTest("getStats calculates totals, rates, and alphabetical tie-break", () => {
  const db = createDatabase(buildSeedData());
  const stats = db.getStats();
  assert.deepEqual(stats, {
    totalTasks: 5,
    tasksPerStatus: {
      pending: 2,
      "in-progress": 1,
      completed: 2,
    },
    tasksPerPriority: {
      high: 2,
      medium: 2,
      low: 1,
    },
    completionRate: 40,
    // JavaScript (2 tasks) ties with Node.js (2 tasks); alphabetical tie-breaker picks JavaScript
    mostActiveSubject: "JavaScript",
  });
});

// 18. Verify original sample data remains unchanged and frozen
runTest("Original sample data remains frozen and unchanged", () => {
  const seedSnapshot = buildSeedData();
  const db = createDatabase(seedSnapshot);
  db.addTask({
    title: "Extra Task",
    subject: "React",
    priority: "low",
    status: "pending",
  });
  db.updateTask("task-001", { status: "completed" });
  db.deleteTask("task-002");

  assert.equal(Object.isFrozen(seedSnapshot), true);
  assert.equal(Object.isFrozen(seedSnapshot.tasks), true);
  assert.equal(Object.isFrozen(seedSnapshot.tasks[0]), true);
  assert.equal(seedSnapshot.tasks.length, 5);
  assert.equal(seedSnapshot.tasks[0].status, "pending");

  // Also test directly with raw Day 1 sampleData without mutating it
  const day1Db = createDatabase({ student: day1Student, tasks: day1Tasks });
  day1Db.deleteTask(1);
  assert.equal(day1Tasks.length, 5);
});

console.log(`Database Tests Summary: ${passedCount} passed, ${failedCount} failed`);

if (failedCount > 0) {
  process.exitCode = 1;
}
