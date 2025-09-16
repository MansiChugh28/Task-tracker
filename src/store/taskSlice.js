import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const initialState = {
  tasks: [],
  currentUserId: null,
  filters: { status: "all", priority: "all" },
  sortBy: "createdAt", // createdAt | priority
  sortOrder: "desc", // asc | desc
};

// Async storage helpers
export const loadTasksFromStorage = createAsyncThunk(
  "tasks/loadFromStorage",
  async (userId) => {
    const saved = localStorage.getItem(`tasks_${userId}`);
    return saved ? JSON.parse(saved) : [];
  }
);

export const saveTasksToStorage = createAsyncThunk(
  "tasks/saveToStorage",
  async ({ tasks, userId }) => {
    localStorage.setItem(`tasks_${userId}`, JSON.stringify(tasks));
    return tasks;
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setCurrentUser: (state, action) => {
      state.currentUserId = action.payload;
    },
    clearCurrentUser: (state) => {
      state.currentUserId = null;
    },

    // CRUD
    addTask: (state, action) => {
      const { taskData, userId } = action.payload;
      const maxId = state.tasks.length
        ? Math.max(...state.tasks.map((t) => parseInt(t.id) || 0))
        : 0;
      state.tasks.push({
        id: (maxId + 1).toString(),
        userId,
        ...taskData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    },
    updateTask: (state, action) => {
      const { id, updates } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        Object.assign(task, updates, { updatedAt: new Date().toISOString() });
      }
    },
    deleteTask: (state, action) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },

    moveTaskStatus: (state, action) => {
      const { id, newStatus } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.status = newStatus;
        task.updatedAt = new Date().toISOString();
      }
    },

    // Filters & sorting
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },
    setPriorityFilter: (state, action) => {
      state.filters.priority = action.payload;
    },
    clearFilters: (state) => {
      state.filters = { status: "all", priority: "all" };
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action) => {
      state.sortOrder = action.payload;
    },

    clearAllTasks: (state) => {
      state.tasks = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadTasksFromStorage.fulfilled, (state, action) => {
      state.tasks = action.payload;
    });
  },
});

export const {
  setCurrentUser,
  clearCurrentUser,
  addTask,
  updateTask,
  deleteTask,
  moveTaskStatus,
  setStatusFilter,
  setPriorityFilter,
  clearFilters,
  setSortBy,
  setSortOrder,
  clearAllTasks,
} = taskSlice.actions;

// Selectors
export const selectAllTasks = (state) => state.tasks.tasks;
export const selectCurrentUserId = (state) => state.tasks.currentUserId;
export const selectUserTasks = (state) => {
  const { tasks, currentUserId } = state.tasks;
  return currentUserId ? tasks.filter((t) => t.userId === currentUserId) : [];
};
export const selectFilters = (state) => state.tasks.filters;
export const selectSortBy = (state) => state.tasks.sortBy;
export const selectSortOrder = (state) => state.tasks.sortOrder;

// Core derived selector
export const selectFilteredAndSortedTasks = (state) => {
  const { tasks, filters, sortBy, sortOrder, currentUserId } = state.tasks;

  let filtered = tasks.filter((t) => {
    const userMatch = currentUserId ? t.userId === currentUserId : false;
    const statusMatch = filters.status === "all" || t.status === filters.status;
    const priorityMatch =
      filters.priority === "all" || t.priority === filters.priority;
    return userMatch && statusMatch && priorityMatch;
  });

  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortBy === "priority") {
      const order = { high: 3, medium: 2, low: 1 };
      cmp = order[a.priority] - order[b.priority];
    } else if (sortBy === "title") {
      cmp = a.title.localeCompare(b.title);
    } else {
      cmp = new Date(a.createdAt) - new Date(b.createdAt);
    }
    return sortOrder === "desc" ? -cmp : cmp;
  });

  return filtered;
};

// Simple task stats
export const selectTaskStats = (state) => {
  const { tasks, currentUserId } = state.tasks;
  const userTasks = currentUserId
    ? tasks.filter((t) => t.userId === currentUserId)
    : [];
  return {
    total: userTasks.length,
    todo: userTasks.filter((t) => t.status === "todo").length,
    inProgress: userTasks.filter((t) => t.status === "in-progress").length,
    done: userTasks.filter((t) => t.status === "done").length,
  };
};

export default taskSlice.reducer;
