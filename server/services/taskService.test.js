// ============================================================
// StudyAI - Day 4: Async Service Demonstration & Unit Tests
// ============================================================

import assert from "node:assert/strict";
import {
  getTaskById,
  createTask,
  getDashboardData,
  createTaskService,
} from "./taskService.js";
import { createDatabase } from "../data/database.js";
import { student as sampleStudent, tasks as sampleTasks } from "../data/sampleData.js";
import asyncUtils from "../utils/asyncUtils.js";

const { fetchWithTimeout } = asyncUtils;

/**
 * Helper to create a clean isolated seed dataset from Day 1 sampleData.
 * @returns {{ student: Object, tasks: Array<Object> }} Seed dataset.
 */
const buildIsolatedSeed = () => ({
  student: {
    ...sampleStudent,
    enrolledSubjects: [...sampleStudent.enrolledSubjects],
    createdAt: new Date(sampleStudent.createdAt.getTime()),
  },
  tasks: sampleTasks.map((task) => ({
    ...task,
    id: `task-${String(task.id).padStart(3, "0")}`,
    dueDate: new Date(task.dueDate.getTime()),
  })),
});

/**
 * Formats an object compactly for clean console output.
 * @param {*} value - Value to format.
 * @returns {string} JSON-like or formatted string.
 */
const formatVal = (value) => JSON.stringify(value, null, 2);

const runDemo = async () => {
  console.log("=== StudyAI Day 4: Async Service Demo ===\n");

  // 1. GET TASK BY ID
  console.log("1. GET TASK BY ID");
  console.log('   Function: await getTaskById("task-001")');
  const foundTask = await getTaskById("task-001");
  console.log("   Result:", formatVal(foundTask));

  // 2. CREATE TASK
  const newTaskPayload = {
    title: "Master Async/Await and Promise.all",
    subject: "JavaScript",
    status: "pending",
    priority: "high",
    dueDate: "2026-12-22",
  };
  console.log("\n2. CREATE TASK");
  console.log("   Function: await createTask(taskData)");
  const createdTask = await createTask(newTaskPayload);
  console.log("   Result:", formatVal(createdTask));

  // 3. DASHBOARD DATA
  console.log("\n3. DASHBOARD DATA");
  console.log('   Function: await getDashboardData("stu_001")');
  const dashboardStart = Date.now();
  const dashboard = await getDashboardData("stu_001");
  const dashboardDurationMs = Date.now() - dashboardStart;
  console.log("   Result:");
  console.log("   Student:", formatVal(dashboard.student));
  console.log("   Tasks:", formatVal(dashboard.tasks));
  console.log("   Stats:", formatVal(dashboard.stats));

  // 4. ERROR HANDLING
  console.log("\n4. ERROR HANDLING");
  try {
    await getTaskById("task-999");
  } catch (error) {
    console.log(`   Missing task: ${error.message}`);
  }

  try {
    await createTask({ title: "Incomplete Task" });
  } catch (error) {
    console.log(`   Invalid task: ${error.message}`);
  }

  // 5. PARALLEL EXECUTION
  console.log("\n5. PARALLEL EXECUTION");
  console.log(`   Dashboard execution time: ${dashboardDurationMs}ms`);

  // 6. TIMEOUT TEST
  console.log("\n6. TIMEOUT TEST");
  const fastOperation = new Promise((resolve) => {
    setTimeout(() => resolve("Completed within time limit"), 50);
  });
  const fastResult = await fetchWithTimeout(fastOperation, 250);
  console.log(`   Successful operation: ${fastResult}`);

  const slowOperation = new Promise((resolve) => {
    setTimeout(() => resolve("Too late"), 300);
  });
  try {
    await fetchWithTimeout(slowOperation, 60);
  } catch (error) {
    console.log(`   Timeout operation: ${error.message}`);
  }
};

// ============================================================
// Automated Tests (Node assert)
// ============================================================

let passedCount = 0;
let failedCount = 0;

const runAsyncTest = async (testName, testFn) => {
  try {
    await testFn();
    passedCount += 1;
  } catch (error) {
    failedCount += 1;
    console.error(`FAIL: ${testName} - ${error.message}`);
  }
};

const runTests = async () => {
  // 1. Get an existing task using getTaskById
  await runAsyncTest("Get existing task using getTaskById", async () => {
    const task = await getTaskById("task-001");
    assert.equal(task.id, "task-001");
    assert.equal(task.subject, "JavaScript");
  });

  // 2. Get a non-existing task and verify "Task not found"
  await runAsyncTest("Non-existing task throws Task not found", async () => {
    await assert.rejects(
      async () => getTaskById("task-404"),
      (err) => err instanceof Error && err.message === "Task not found"
    );
  });

  // 3. Reject an empty task ID
  await runAsyncTest("Reject empty or invalid task ID", async () => {
    await assert.rejects(async () => getTaskById(""), TypeError);
    await assert.rejects(async () => getTaskById("   "), TypeError);
    await assert.rejects(async () => getTaskById(null), TypeError);
  });

  // 4. Create a valid task
  await runAsyncTest("Create a valid task", async () => {
    const isolatedService = createTaskService(createDatabase(buildIsolatedSeed()));
    const created = await isolatedService.createTask({
      title: "Build Async Service",
      subject: "Node.js",
      status: "in-progress",
      priority: "high",
      dueDate: "2026-12-25",
    });
    assert.equal(created.id, "task-006");
    assert.equal(created.title, "Build Async Service");
  });

  // 5. Reject invalid task data
  await runAsyncTest("Reject null, undefined, or non-object task data", async () => {
    await assert.rejects(async () => createTask(null), TypeError);
    await assert.rejects(async () => createTask(undefined), TypeError);
    await assert.rejects(async () => createTask("invalid"), TypeError);
    await assert.rejects(async () => createTask([]), TypeError);
  });

  // 6. Reject missing required task fields
  await runAsyncTest("Reject missing required task fields", async () => {
    await assert.rejects(
      async () => createTask({ subject: "React", status: "pending", priority: "high" }),
      /title/
    );
    await assert.rejects(
      async () => createTask({ title: "Study Hooks", status: "pending", priority: "high" }),
      /subject/
    );
  });

  // 7. Reject invalid status and priority values
  await runAsyncTest("Reject invalid status and priority values", async () => {
    await assert.rejects(
      async () =>
        createTask({
          title: "Test Task",
          subject: "React",
          status: "archived",
          priority: "high",
        }),
      /Invalid status/
    );
    await assert.rejects(
      async () =>
        createTask({
          title: "Test Task",
          subject: "React",
          status: "pending",
          priority: "urgent",
        }),
      /Invalid priority/
    );
  });

  // 8. Get dashboard data for an existing student
  await runAsyncTest("Get dashboard data for existing student", async () => {
    const data = await getDashboardData("stu_001");
    assert.equal(data.student.id, "stu_001");
    assert.equal(data.student.name, "Alice");
  });

  // 9. Verify dashboard contains student, tasks, and stats
  await runAsyncTest("Dashboard contains student, tasks, and stats", async () => {
    const isolatedService = createTaskService(createDatabase(buildIsolatedSeed()));
    const data = await isolatedService.getDashboardData("stu_001");
    assert.ok(data.student && typeof data.student === "object");
    assert.ok(Array.isArray(data.tasks));
    assert.equal(data.tasks.length, 5);
    assert.equal(data.stats.totalTasks, 5);
    assert.equal(data.stats.completionRate, 40);
  });

  // 10. Reject an invalid student ID
  await runAsyncTest("Reject invalid student ID", async () => {
    await assert.rejects(async () => getDashboardData(""), TypeError);
    await assert.rejects(async () => getDashboardData(null), TypeError);
    await assert.rejects(async () => getDashboardData({}), TypeError);
  });

  // 11. Reject a student ID that does not exist
  await runAsyncTest("Reject non-existent student ID with Student not found", async () => {
    await assert.rejects(
      async () => getDashboardData("stu_999"),
      (err) => err instanceof Error && err.message === "Student not found"
    );
  });

  // 12. Verify dashboard operations execute in parallel
  await runAsyncTest("Verify dashboard operations execute in parallel via Promise.all", async () => {
    // Deterministic 220ms delay per call: 3 sequential calls >= 660ms; parallel should finish < 450ms
    const fixedDelay = () => new Promise((resolve) => setTimeout(() => resolve(220), 220));
    const parallelService = createTaskService(createDatabase(buildIsolatedSeed()), fixedDelay);

    const startTime = Date.now();
    const data = await parallelService.getDashboardData("stu_001");
    const elapsedMs = Date.now() - startTime;

    assert.equal(data.student.id, "stu_001");
    assert.ok(
      elapsedMs < 450,
      `Expected parallel execution (< 450ms), but took ${elapsedMs}ms`
    );
  });

  // 13. Test fetchWithTimeout with a Promise that resolves before timeout
  await runAsyncTest("fetchWithTimeout resolves when operation completes in time", async () => {
    const fastPromise = new Promise((resolve) => {
      setTimeout(() => resolve("OK"), 30);
    });
    const result = await fetchWithTimeout(fastPromise, 200);
    assert.equal(result, "OK");
  });

  // 14. Test fetchWithTimeout with a Promise that exceeds timeout
  await runAsyncTest("fetchWithTimeout rejects when operation exceeds timeout", async () => {
    const slowPromise = new Promise((resolve) => {
      setTimeout(() => resolve("Slow"), 250);
    });
    await assert.rejects(
      async () => fetchWithTimeout(slowPromise, 40),
      (err) => err instanceof Error && err.message.includes("timed out after 40ms")
    );

    // Also verify invalid timeout argument handling
    await assert.rejects(async () => fetchWithTimeout(Promise.resolve(1), -10), TypeError);
    await assert.rejects(async () => fetchWithTimeout("not-a-promise", 100), TypeError);
  });

  console.log("\n=== TEST SUMMARY ===");
  console.log(`Passed: ${passedCount}`);
  console.log(`Failed: ${failedCount}`);

  if (failedCount > 0) {
    process.exitCode = 1;
  }
};

await runDemo();
await runTests();
