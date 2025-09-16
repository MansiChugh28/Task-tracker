import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import {
  selectFilteredAndSortedTasks,
  selectTaskStats,
  selectCurrentUserId,
  deleteTask,
  moveTaskStatus,
  loadTasksFromStorage,
  setCurrentUser,
  clearCurrentUser,
} from "../store/taskSlice";
import TaskForm from "./TaskForm";
import TaskFilters from "./TaskFilters";
import { Button } from "@/components/ui/button";

// Color maps
const STATUS_COLORS = {
  done: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  "in-progress":
    "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  todo: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

const PRIORITY_COLORS = {
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  medium:
    "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

const getStatusColor = (status) =>
  STATUS_COLORS[status] || STATUS_COLORS.default;
const getPriorityColor = (priority) =>
  PRIORITY_COLORS[priority] || PRIORITY_COLORS.default;

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const { theme, toggleTheme } = useTheme();
  const tasks = useSelector(selectFilteredAndSortedTasks);
  const stats = useSelector(selectTaskStats);
  const currentUserId = useSelector(selectCurrentUserId);

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Sync current user tasks with store
  useEffect(() => {
    if (user && user.id !== currentUserId) {
      dispatch(setCurrentUser(user.id));
      dispatch(loadTasksFromStorage(user.id));
    } else if (!user && currentUserId) {
      dispatch(clearCurrentUser());
    }
  }, [user, currentUserId, dispatch]);

  const handleDeleteTask = (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      dispatch(deleteTask(taskId));
    }
  };

  const handleStatusChange = (taskId, currentStatus) => {
    const newStatus =
      currentStatus === "todo"
        ? "in-progress"
        : currentStatus === "in-progress"
        ? "done"
        : "todo";
    dispatch(moveTaskStatus({ id: taskId, newStatus }));
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleCloseTaskForm = () => {
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Welcome back, {user?.name}! {user?.avatar}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                {theme === "light" ? "🌙" : "☀️"}
              </button>
              <Button
                onClick={() => {
                  dispatch(clearCurrentUser());
                  logout();
                }}
                variant="outline"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[
              {
                label: "Total Tasks",
                value: stats.total,
                color: "bg-blue-500",
                short: "T",
              },
              {
                label: "Todo",
                value: stats.todo,
                color: "bg-yellow-500",
                short: "T",
              },
              {
                label: "In Progress",
                value: stats.inProgress,
                color: "bg-blue-500",
                short: "P",
              },
              {
                label: "Done",
                value: stats.done,
                color: "bg-green-500",
                short: "D",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg"
              >
                <div className="p-5 flex items-center">
                  <div
                    className={`w-8 h-8 rounded-md flex items-center justify-center text-white text-sm font-medium ${stat.color}`}
                  >
                    {stat.short}
                  </div>
                  <div className="ml-5 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                        {stat.label}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900 dark:text-white">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tasks Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Tasks
            </h2>
            <Button
              onClick={() => setShowTaskForm(true)}
              className="cursor-pointer"
            >
              Add New Task
            </Button>
          </div>

          <TaskFilters />

          {/* Task List */}
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 dark:text-gray-500 text-6xl mb-4">
                  📝
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No tasks found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {stats.total === 0
                    ? "Get started by creating your first task!"
                    : "Try adjusting your filters to see more tasks."}
                </p>
                {stats.total === 0 && (
                  <Button onClick={() => setShowTaskForm(true)}>
                    Create Your First Task
                  </Button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => navigate(`/task/${task.id}`)}
                  >
                    <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                      <div className="flex items-center flex-1">
                        <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {task.title.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">
                              {task.title}
                            </span>
                            <span
                              className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                task.status
                              )}`}
                            >
                              {task.status.replace("-", " ")}
                            </span>
                            <span
                              className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                                task.priority
                              )}`}
                            >
                              {task.priority}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {task.description}
                          </p>
                          <div className="mt-1 flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <span>Created: {formatDate(task.createdAt)}</span>
                            {task.updatedAt !== task.createdAt && (
                              <>
                                <span className="mx-2">•</span>
                                <span>
                                  Updated: {formatDate(task.updatedAt)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(task.id, task.status);
                          }}
                          className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800"
                          title="Change status"
                        >
                          {task.status === "todo"
                            ? "Start"
                            : task.status === "in-progress"
                            ? "In-Progress"
                            : "Reopen"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTask(task);
                          }}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          title="Edit task"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTask(task.id);
                          }}
                          className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                          title="Delete task"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      {showTaskForm && (
        <TaskForm task={editingTask} onClose={handleCloseTaskForm} />
      )}
    </div>
  );
};

export default Dashboard;
