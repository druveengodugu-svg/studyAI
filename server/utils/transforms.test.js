// ============================================================
// StudyAI - Day 3: Transforms Demonstration & Unit Tests
// ============================================================

const assert = require("assert");
const {
  transformTask,
  transformStudent,
  transformTasks,
  getTasksBySubject,
  getCompletedTaskPercentage,
} = require("./transforms");

const sampleStudent = {
  id: "stu_001",
  name: "  Alice  ",
  email: "alice@example.com",
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: new Date(2026, 10, 15),
  internalToken: "secret-should-not-leak",
};

const sampleTasks = [
  {
    id: "task-001",
    title: "  Practice JavaScript Array Methods  ",
    subject: "JavaScript",
    status: "pending",
    priority: "high",
    dueDate: new Date(2026, 11, 1),
    internalMeta: { createdBy: "system" },
  },
  {
    id: "task-002",
    title: "Build Reusable Button Component in React",
    subject: "React",
    status: "in-progress",
    priority: "high",
    dueDate: new Date(2026, 11, 2),
  },
  {
    id: "task-003",
    title: "Read Node.js Event Loop Documentation",
    subject: "Node.js",
    status: "completed",
    priority: "medium",
    dueDate: "2026-11-28",
  },
  {
    id: "task-004",
    title: "Complete ES6 Modules Quiz",
    subject: "JavaScript",
    status: "completed",
    priority: "low",
    dueDate: "2026-12-04",
  },
];

// ============================================================
// Part 1: Dynamic Transform Outputs
// ============================================================

console.log("=== StudyAI Day 3: Transforms Output ===\n");

console.log("1. transformTask(sampleTasks[0]);\n");
console.log("Output:");
console.log(transformTask(sampleTasks[0]));

console.log("\n2. transformStudent(sampleStudent);\n");
console.log("Output:");
console.log(transformStudent(sampleStudent));

console.log("\n3. transformTasks(sampleTasks);\n");
console.log("Output:");
console.log(transformTasks(sampleTasks));

console.log('\n4. getTasksBySubject(sampleTasks, "JavaScript");\n');
console.log("Output:");
console.log(getTasksBySubject(sampleTasks, "JavaScript"));

console.log("\n5. getCompletedTaskPercentage(sampleTasks);\n");
console.log("Output:");
console.log(getCompletedTaskPercentage(sampleTasks));

console.log("\n=== Transforms Tests ===\n");

// ============================================================
// Part 2: Automated Tests (Node assert)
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

// 1. transformTask()
runTest("transformTask returns clean API-friendly task object", () => {
  const transformed = transformTask(sampleTasks[0]);
  assert.deepStrictEqual(Object.keys(transformed), [
    "id",
    "title",
    "subject",
    "status",
    "priority",
    "dueDate",
  ]);
  assert.strictEqual(transformed.id, "task-001");
  assert.strictEqual(transformed.title, "Practice JavaScript Array Methods");
  assert.strictEqual(transformed.dueDate, "2026-12-01");
  assert.strictEqual(transformed.internalMeta, undefined);
});

// 2. transformStudent()
runTest("transformStudent returns clean student object and handles optional fields", () => {
  const transformed = transformStudent(sampleStudent);
  assert.deepStrictEqual(Object.keys(transformed), [
    "id",
    "name",
    "email",
    "enrolledSubjects",
    "createdAt",
  ]);
  assert.strictEqual(transformed.name, "Alice");
  assert.deepStrictEqual(transformed.enrolledSubjects, ["JavaScript", "React", "Node.js"]);
  assert.strictEqual(transformed.internalToken, undefined);

  const minimalStudent = transformStudent({ id: "stu_002", name: "Bob", email: "bob@example.com" });
  assert.deepStrictEqual(minimalStudent.enrolledSubjects, []);
  assert.strictEqual(minimalStudent.createdAt, null);
});

// 3. transformTasks()
runTest("transformTasks maps every task into a new array", () => {
  const transformedList = transformTasks(sampleTasks);
  assert.strictEqual(transformedList.length, 4);
  assert.notStrictEqual(transformedList, sampleTasks);
  assert.strictEqual(transformedList[0].title, "Practice JavaScript Array Methods");
  assert.strictEqual(transformedList[2].dueDate, "2026-11-28");
});

// 4. getTasksBySubject()
runTest("getTasksBySubject filters tasks by exact subject", () => {
  const jsTasks = getTasksBySubject(sampleTasks, "JavaScript");
  assert.strictEqual(jsTasks.length, 2);
  assert.ok(jsTasks.every((t) => t.subject === "JavaScript"));

  const emptyMatch = getTasksBySubject(sampleTasks, "Python");
  assert.deepStrictEqual(emptyMatch, []);
});

// 5. getCompletedTaskPercentage()
runTest("getCompletedTaskPercentage calculates accurate percentage", () => {
  assert.strictEqual(getCompletedTaskPercentage(sampleTasks), 50);

  const allCompleted = sampleTasks.map((t) => ({ ...t, status: "completed" }));
  assert.strictEqual(getCompletedTaskPercentage(allCompleted), 100);

  const noneCompleted = sampleTasks.map((t) => ({ ...t, status: "pending" }));
  assert.strictEqual(getCompletedTaskPercentage(noneCompleted), 0);
});

// 6. Empty array handling
runTest("Empty array handling across array transforms", () => {
  assert.deepStrictEqual(transformTasks([]), []);
  assert.deepStrictEqual(getTasksBySubject([], "JavaScript"), []);
  assert.strictEqual(getCompletedTaskPercentage([]), 0);
});

// 7. Invalid input handling
runTest("Invalid input handling throws TypeError", () => {
  assert.throws(() => transformTask(null), TypeError);
  assert.throws(() => transformTask([]), TypeError);
  assert.throws(() => transformStudent("Alice"), TypeError);
  assert.throws(() => transformTasks("not-an-array"), TypeError);
  assert.throws(() => getTasksBySubject(null, "JavaScript"), TypeError);
  assert.throws(() => getTasksBySubject(sampleTasks, 123), TypeError);
  assert.throws(() => getCompletedTaskPercentage({}), TypeError);
});

// 8. Verify original objects remain unchanged
runTest("Original objects and arrays remain unchanged after transforms", () => {
  const transformedStudent = transformStudent(sampleStudent);
  transformedStudent.enrolledSubjects.push("Python");
  assert.deepStrictEqual(sampleStudent.enrolledSubjects, ["JavaScript", "React", "Node.js"]);
  assert.strictEqual(sampleStudent.name, "  Alice  ");

  const transformedTask = transformTask(sampleTasks[0]);
  transformedTask.status = "completed";
  assert.strictEqual(sampleTasks[0].status, "pending");
  assert.strictEqual(sampleTasks[0].title, "  Practice JavaScript Array Methods  ");
});

console.log(`Transforms Tests Summary: ${passedCount} passed, ${failedCount} failed`);

if (failedCount > 0) {
  process.exitCode = 1;
}
