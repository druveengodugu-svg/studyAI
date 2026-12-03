// ============================================================
// StudyAI - Day 2: Unit Tests for taskUtils.js
// ============================================================

const assert = require("assert");
const util = require("util");
const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
} = require("./taskUtils");

const sampleTasks = [
  {
    id: "task-001",
    title: "Practice JavaScript Array Methods",
    subject: "JavaScript",
    status: "pending",
    priority: "high",
    dueDate: "2026-12-10",
  },
  {
    id: "task-002",
    title: "Build React Study Timer",
    subject: "React",
    status: "in-progress",
    priority: "medium",
    dueDate: "2026-12-06",
  },
  {
    id: "task-003",
    title: "Create Node.js REST Notes",
    subject: "Node.js",
    status: "completed",
    priority: "low",
    dueDate: "2026-12-02",
  },
  {
    id: "task-004",
    title: "Debug Async Promises Exercise",
    subject: "JavaScript",
    status: "pending",
    priority: "medium",
    dueDate: "2026-12-08",
  },
];

let passedCount = 0;
let failedCount = 0;

/**
 * Executes a named test case and logs PASS or FAIL cleanly.
 * @param {string} testName - Readable test label.
 * @param {Function} testFn - Test assertion callback.
 */
const runTest = (testName, testFn) => {
  try {
    testFn();
    passedCount += 1;
  } catch (error) {
    failedCount += 1;
    console.error(`FAIL: ${testName} - ${error.message}`);
  }
};

// ============================================================
// Function Outputs Demonstration
// ============================================================

const formatAsComment = (value) => {
  const formatted =
    typeof value === "string"
      ? JSON.stringify(value)
      : util.inspect(value, { depth: null, breakLength: Infinity, compact: true });

  return `// ${formatted}`;
};

// 1. createTaskIdGenerator() with three generated IDs
const generateId = createTaskIdGenerator();
console.log("const generateId = createTaskIdGenerator();");
console.log(`generateId(); // ${JSON.stringify(generateId())}`);
console.log(`generateId(); // ${JSON.stringify(generateId())}`);
console.log(`generateId(); // ${JSON.stringify(generateId())}`);

// 2. filterTasks() with high-priority tasks
console.log('filterTasks(tasks, t => t.priority === "high");');
console.log(formatAsComment(filterTasks(sampleTasks, (t) => t.priority === "high")));

// 3. sortTasks() with priority ascending and descending
console.log('sortTasks(tasks, "priority", "asc");');
console.log(formatAsComment(sortTasks(sampleTasks, "priority", "asc")));
console.log('sortTasks(tasks, "priority", "desc");');
console.log(formatAsComment(sortTasks(sampleTasks, "priority", "desc")));

// 4. taskStats() with the complete statistics object
console.log("taskStats(tasks);");
console.log(formatAsComment(taskStats(sampleTasks)));

// 5. formatTaskForDisplay() with its formatted string
console.log("formatTaskForDisplay(tasks[0]);");
console.log(formatAsComment(formatTaskForDisplay(sampleTasks[0])));

// 6. createTaskLogger() with operation history
const logger = createTaskLogger();
logger.log("added", "task-001");
logger.log("updated", "task-001");
logger.log("deleted", "task-002");
console.log("const logger = createTaskLogger();");
console.log('logger.log("added", "task-001");');
console.log('logger.log("updated", "task-001");');
console.log('logger.log("deleted", "task-002");');
console.log("logger.getHistory();");
console.log(formatAsComment(logger.getHistory()));

// 1. Filter tasks by high priority
runTest("Filter tasks by high priority", () => {
  const highPriority = filterTasks(sampleTasks, (t) => t.priority === "high");
  assert.strictEqual(highPriority.length, 1);
  assert.strictEqual(highPriority[0].id, "task-001");
});

// 2. Filter tasks by pending status
runTest("Filter tasks by pending status", () => {
  const pendingTasks = filterTasks(sampleTasks, (t) => t.status === "pending");
  assert.strictEqual(pendingTasks.length, 2);
  assert.deepStrictEqual(
    pendingTasks.map((t) => t.id),
    ["task-001", "task-004"]
  );
});

// 3. Filter tasks using a custom callback
runTest("Filter tasks using custom callback", () => {
  const jsPendingTasks = filterTasks(
    sampleTasks,
    (t) => t.subject === "JavaScript" && t.dueDate >= "2026-12-09"
  );
  assert.strictEqual(jsPendingTasks.length, 1);
  assert.strictEqual(jsPendingTasks[0].title, "Practice JavaScript Array Methods");
});

// 4. Sort tasks by priority ascending (High -> Medium -> Low)
runTest("Sort tasks by priority ascending", () => {
  const sorted = sortTasks(sampleTasks, "priority", "asc");
  assert.deepStrictEqual(
    sorted.map((t) => t.priority),
    ["high", "medium", "medium", "low"]
  );
});

// 5. Sort tasks by priority descending (Low -> Medium -> High)
runTest("Sort tasks by priority descending", () => {
  const sorted = sortTasks(sampleTasks, "priority", "desc");
  assert.deepStrictEqual(
    sorted.map((t) => t.priority),
    ["low", "medium", "medium", "high"]
  );
});

// 6. Sort tasks by dueDate
runTest("Sort tasks by dueDate", () => {
  const sortedAsc = sortTasks(sampleTasks, "dueDate", "asc");
  assert.deepStrictEqual(
    sortedAsc.map((t) => t.id),
    ["task-003", "task-002", "task-004", "task-001"]
  );

  const sortedDesc = sortTasks(sampleTasks, "dueDate", "desc");
  assert.deepStrictEqual(
    sortedDesc.map((t) => t.id),
    ["task-001", "task-004", "task-002", "task-003"]
  );
});

// 7. Sort tasks by title
runTest("Sort tasks by title", () => {
  const sorted = sortTasks(sampleTasks, "title", "asc");
  assert.deepStrictEqual(
    sorted.map((t) => t.title),
    [
      "Build React Study Timer",
      "Create Node.js REST Notes",
      "Debug Async Promises Exercise",
      "Practice JavaScript Array Methods",
    ]
  );
});

// 8. Verify that the original array is unchanged after sorting
runTest("Original array remains unchanged after sorting", () => {
  const originalOrder = sampleTasks.map((t) => t.id);
  const sorted = sortTasks(sampleTasks, "title", "desc");
  assert.notStrictEqual(sorted, sampleTasks);
  assert.deepStrictEqual(
    sampleTasks.map((t) => t.id),
    originalOrder
  );
});

// 9. Generate at least five sequential task IDs
runTest("Sequential ID generation for at least five IDs", () => {
  const generateId = createTaskIdGenerator();
  const ids = [generateId(), generateId(), generateId(), generateId(), generateId()];
  assert.deepStrictEqual(ids, [
    "task-001",
    "task-002",
    "task-003",
    "task-004",
    "task-005",
  ]);
});

// 10. Verify separate ID generators maintain independent counters
runTest("Separate ID generators maintain independent counters", () => {
  const generatorA = createTaskIdGenerator();
  const generatorB = createTaskIdGenerator();

  assert.strictEqual(generatorA(), "task-001");
  assert.strictEqual(generatorA(), "task-002");
  assert.strictEqual(generatorB(), "task-001");
  assert.strictEqual(generatorA(), "task-003");
  assert.strictEqual(generatorB(), "task-002");
});

// 11. Calculate task statistics
runTest("Calculate task statistics", () => {
  const stats = taskStats(sampleTasks);
  assert.deepStrictEqual(stats, {
    byStatus: {
      pending: 2,
      "in-progress": 1,
      completed: 1,
    },
    byPriority: {
      high: 1,
      medium: 2,
      low: 1,
    },
  });
});

// 12. Test statistics with an empty array
runTest("Calculate task statistics with empty array", () => {
  const emptyStats = taskStats([]);
  assert.deepStrictEqual(emptyStats, {
    byStatus: {},
    byPriority: {},
  });
});

// 13. Format a task for display
runTest("Format task for display", () => {
  const formatted = formatTaskForDisplay(sampleTasks[0]);
  assert.strictEqual(
    formatted,
    "[task-001] Practice JavaScript Array Methods | Subject: JavaScript | Status: pending | Priority: high | Due: 2026-12-10"
  );
});

// 14. Test invalid inputs and error handling
runTest("Invalid inputs and error handling", () => {
  assert.throws(() => filterTasks("not-an-array", () => true), TypeError);
  assert.throws(() => filterTasks(sampleTasks, "not-a-function"), TypeError);

  assert.throws(() => sortTasks(null, "title"), TypeError);
  assert.throws(() => sortTasks(sampleTasks, ""), TypeError);
  assert.throws(() => sortTasks(sampleTasks, "title", "invalid"), Error);

  assert.throws(() => taskStats({}), TypeError);

  assert.throws(() => formatTaskForDisplay(null), TypeError);
  assert.throws(() => formatTaskForDisplay({ id: "task-001" }), Error);
  assert.throws(
    () =>
      formatTaskForDisplay({
        id: "task-001",
        title: "Test",
        subject: "JS",
        status: "pending",
        priority: "high",
        dueDate: "not-a-date",
      }),
    Error
  );

  const logger = createTaskLogger();
  assert.throws(() => logger.log("archived", "task-001"), Error);
  assert.throws(() => logger.log("added", ""), TypeError);
});

// 15. Test the task logger's added, updated, and deleted operations
runTest("Task logger added, updated, and deleted operations", () => {
  const logger = createTaskLogger();
  logger.log("added", "task-001");
  logger.log("updated", "task-001");
  logger.log("deleted", "task-002");

  const history = logger.getHistory();
  assert.strictEqual(history.length, 3);
  assert.strictEqual(history[0].operation, "added");
  assert.strictEqual(history[0].taskId, "task-001");
  assert.strictEqual(typeof history[0].timestamp, "string");

  assert.strictEqual(history[1].operation, "updated");
  assert.strictEqual(history[1].taskId, "task-001");

  assert.strictEqual(history[2].operation, "deleted");
  assert.strictEqual(history[2].taskId, "task-002");

  // Mutating returned history should not affect private history inside closure
  history.pop();
  assert.strictEqual(logger.getHistory().length, 3);
});

if (failedCount > 0) {
  console.error(`\n${failedCount} of ${passedCount + failedCount} tests failed`);
  process.exitCode = 1;
} else {
  console.log(`\n// All ${passedCount} tests passed`);
}
