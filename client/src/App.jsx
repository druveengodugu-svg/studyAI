import { useState } from "react";
import Header from "./components/Header.jsx";
import AddTaskForm from "./components/AddTaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

const generateTaskId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const App = () => {
  const [tasks, setTasks] = useState([]);

  const handleAddTask = (taskData) => {
    const newTask = {
      id: generateTaskId(),
      title: taskData.title,
      subject: taskData.subject,
      priority: taskData.priority,
      status: "Pending",
    };

    setTasks((prevTasks) => [...prevTasks, newTask]);
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content" id="tasks">
        <AddTaskForm onAddTask={handleAddTask} />
        <TaskList tasks={tasks} />
      </main>
    </div>
  );
};

export default App;
