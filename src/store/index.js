import { configureStore } from "@reduxjs/toolkit";
import taskReducer from "./taskSlice";

// localStorage persistence middleware
const localStorageMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  // Persist only when tasks actually change (avoid setCurrentUser/clearCurrentUser)
  const shouldPersist = [
    "tasks/addTask",
    "tasks/updateTask",
    "tasks/deleteTask",
    "tasks/moveTaskStatus",
    "tasks/clearAllTasks",
    "tasks/loadFromStorage/fulfilled",
  ].includes(action.type);

  if (shouldPersist) {
    const state = store.getState();
    const currentUserId = state.tasks.currentUserId;
    if (currentUserId) {
      const userTasks = state.tasks.tasks.filter(
        (task) => task.userId === currentUserId
      );
      const storageKey = `tasks_${currentUserId}`;
      localStorage.setItem(storageKey, JSON.stringify(userTasks));
    }
  }

  return result;
};

export const store = configureStore({
  reducer: {
    tasks: taskReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }).concat(localStorageMiddleware),
});
