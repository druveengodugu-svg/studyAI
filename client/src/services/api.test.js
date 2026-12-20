// ============================================================
// StudyAI - Day 5: API Client & Task Service Tests (ES Module)
// Uses mocked global fetch responses — no live HTTP server needed.
// ============================================================

import assert from "node:assert/strict";
import { API_BASE_URL, apiClient, AUTH_TOKEN_STORAGE_KEY } from "./api.js";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./taskService.js";

/**
 * Helper to construct a Fetch-like Response mock object.
 * @param {Object} params - Mock response configuration.
 * @returns {Object} Mock response object.
 */
const createMockResponse = ({
  status = 200,
  statusText = "OK",
  body = "",
  contentType = "application/json",
} = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText,
  headers: {
    get: (name) => (name.toLowerCase() === "content-type" ? contentType : null),
  },
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

const originalFetch = globalThis.fetch;
const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage"
);

const restoreGlobals = () => {
  globalThis.fetch = originalFetch;
  if (originalLocalStorageDescriptor) {
    Object.defineProperty(globalThis, "localStorage", originalLocalStorageDescriptor);
  } else {
    delete globalThis.localStorage;
  }
};

// ============================================================
// Part 1: Live Output Demonstration (Mocked Fetch)
// ============================================================

const runDemo = async () => {
  console.log("=== StudyAI Day 5: API Client Tests ===\n");

  const capturedCalls = [];

  globalThis.fetch = async (url, config) => {
    capturedCalls.push({ url, config });

    if (config.method === "GET") {
      return createMockResponse({
        status: 200,
        body: [
          { id: "task-001", title: "Practice JavaScript Array Methods", completed: false },
          { id: "task-002", title: "Build React Study Timer", completed: true },
        ],
      });
    }

    if (config.method === "POST") {
      const payload = JSON.parse(config.body);
      return createMockResponse({
        status: 201,
        statusText: "Created",
        body: { id: "task-003", completed: false, ...payload },
      });
    }

    if (config.method === "PUT" || config.method === "PATCH") {
      const payload = JSON.parse(config.body);
      return createMockResponse({
        status: 200,
        body: { id: "task-001", title: "Practice JavaScript Array Methods", ...payload },
      });
    }

    if (config.method === "DELETE") {
      return createMockResponse({ status: 204, statusText: "No Content", body: "" });
    }

    return createMockResponse({ status: 404, statusText: "Not Found", body: { message: "Not found" } });
  };

  // GET TASKS
  const tasksResult = await getTasks();
  console.log("GET TASKS");
  console.log(`Method: ${capturedCalls[0].config.method}`);
  console.log("Result:", JSON.stringify(tasksResult));

  // CREATE TASK
  const createdResult = await createTask({ title: "Learn Fetch API", subject: "JavaScript" });
  console.log("\nCREATE TASK");
  console.log(`Method: ${capturedCalls[1].config.method}`);
  console.log("Result:", JSON.stringify(createdResult));

  // UPDATE TASK
  const updatedResult = await updateTask("task-001", { completed: true });
  console.log("\nUPDATE TASK");
  console.log(`Method: ${capturedCalls[2].config.method}`);
  console.log("Result:", JSON.stringify(updatedResult));

  // DELETE TASK
  const deletedResult = await deleteTask("task-001");
  console.log("\nDELETE TASK");
  console.log(`Method: ${capturedCalls[3].config.method}`);
  console.log("Result:", JSON.stringify(deletedResult));

  // ERROR HANDLING
  console.log("\nERROR HANDLING");
  globalThis.fetch = async () =>
    createMockResponse({
      status: 404,
      statusText: "Not Found",
      body: { message: "Task not found" },
    });
  try {
    await getTasks();
  } catch (httpErr) {
    console.log(`HTTP Error: ${httpErr.message}`);
  }

  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  try {
    await getTasks();
  } catch (netErr) {
    console.log(`Network Error: ${netErr.message}`);
  }

  restoreGlobals();
};

// ============================================================
// Part 2: Automated Assertions (Node assert)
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
  } finally {
    restoreGlobals();
  }
};

const runTests = async () => {
  // 1. GET request support & JSON parsing
  await runAsyncTest("GET request support and JSON response parsing", async () => {
    let seenMethod;
    let seenUrl;
    globalThis.fetch = async (url, config) => {
      seenUrl = url;
      seenMethod = config.method;
      return createMockResponse({ status: 200, body: [{ id: "1", title: "Study" }] });
    };

    const result = await getTasks();
    assert.equal(seenMethod, "GET");
    assert.equal(seenUrl, `${API_BASE_URL}/tasks`);
    assert.deepEqual(result, [{ id: "1", title: "Study" }]);
  });

  // 2. POST request support, JSON.stringify, and automatic Content-Type
  await runAsyncTest("POST request auto-sets Content-Type and stringifies JSON body", async () => {
    let seenConfig;
    globalThis.fetch = async (_, config) => {
      seenConfig = config;
      return createMockResponse({ status: 201, body: { id: "2", title: "Write Tests" } });
    };

    const result = await createTask({ title: "Write Tests" });
    assert.equal(seenConfig.method, "POST");
    assert.equal(seenConfig.headers["Content-Type"], "application/json");
    assert.equal(seenConfig.body, JSON.stringify({ title: "Write Tests" }));
    assert.deepEqual(result, { id: "2", title: "Write Tests" });
  });

  // 3. PUT and PATCH request support + preserving custom Content-Type
  await runAsyncTest("PUT and PATCH request support", async () => {
    const calls = [];
    globalThis.fetch = async (url, config) => {
      calls.push({ url, config });
      return createMockResponse({ status: 200, body: { id: "task-001", completed: true } });
    };

    await updateTask("task-001", { completed: true });
    await updateTask(
      "task-001",
      { title: "Replaced" },
      { method: "PUT", headers: { "content-type": "application/merge-patch+json" } }
    );

    assert.equal(calls[0].config.method, "PUT");
    assert.equal(calls[0].url, `${API_BASE_URL}/tasks/task-001`);
    assert.equal(calls[1].config.method, "PUT");
    assert.equal(calls[1].config.headers["content-type"], "application/merge-patch+json");
    assert.equal(calls[1].config.headers["Content-Type"], undefined);
  });

  // 4. DELETE request support & HTTP 204 empty response handling
  await runAsyncTest("DELETE request and HTTP 204 empty response handling", async () => {
    let seenMethod;
    globalThis.fetch = async (_, config) => {
      seenMethod = config.method;
      return createMockResponse({ status: 204, statusText: "No Content", body: "" });
    };

    const result = await deleteTask("task-001");
    assert.equal(seenMethod, "DELETE");
    assert.equal(result, null);
  });

  // 5. Authorization Bearer header from localStorage and safe fallback when unavailable
  await runAsyncTest("Authorization Bearer header from localStorage and safe fallback", async () => {
    let capturedAuth;
    globalThis.localStorage = {
      getItem: (key) => (key === AUTH_TOKEN_STORAGE_KEY ? "jwt-secret-123" : null),
    };
    globalThis.fetch = async (_, config) => {
      capturedAuth = config.headers.Authorization;
      return createMockResponse({ status: 200, body: [] });
    };

    await apiClient("/tasks");
    assert.equal(capturedAuth, "Bearer jwt-secret-123");

    // Simulate throwing localStorage without crashing
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("SecurityError: localStorage disabled");
      },
    });
    const fallbackResult = await apiClient("/tasks");
    assert.deepEqual(fallbackResult, []);
    assert.equal(capturedAuth, undefined);
  });

  // 6. Invalid JSON response handling
  await runAsyncTest("Invalid JSON response handling", async () => {
    globalThis.fetch = async () =>
      createMockResponse({
        status: 200,
        contentType: "application/json",
        body: "{not-valid-json",
      });

    await assert.rejects(
      async () => apiClient("/tasks"),
      (err) => err instanceof Error && err.message.includes("Invalid JSON response") && err.status === 200
    );

    // Non-JSON plain text response returns text cleanly
    globalThis.fetch = async () =>
      createMockResponse({
        status: 200,
        contentType: "text/plain",
        body: "OK",
      });
    const textResult = await apiClient("/health");
    assert.equal(textResult, "OK");
  });

  // 7. HTTP error handling preserves status and message
  await runAsyncTest("HTTP error handling preserves status code and message", async () => {
    globalThis.fetch = async () =>
      createMockResponse({
        status: 500,
        statusText: "Internal Server Error",
        body: { message: "Database unavailable" },
      });

    await assert.rejects(
      async () => apiClient("/tasks"),
      (err) =>
        err instanceof Error &&
        err.status === 500 &&
        err.message === "HTTP 500: Database unavailable"
    );
  });

  // 8. Network error handling
  await runAsyncTest("Network error handling preserves cause and wraps cleanly", async () => {
    globalThis.fetch = async () => {
      throw new TypeError("ECONNREFUSED");
    };

    await assert.rejects(
      async () => apiClient("/tasks"),
      (err) =>
        err instanceof Error &&
        err.message.includes("Network error") &&
        err.message.includes("ECONNREFUSED")
    );
  });

  // 9. Validation errors in taskService
  await runAsyncTest("taskService validates invalid inputs before fetch", async () => {
    await assert.rejects(async () => createTask({ title: "   " }), /title is required/);
    await assert.rejects(async () => updateTask("", { completed: true }), TypeError);
    await assert.rejects(async () => updateTask("1", {}), /at least one property/);
    await assert.rejects(async () => deleteTask(null), TypeError);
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
