## My App — Task Tracker 

This is a small task management app built with React, Vite, Redux Toolkit, and a couple of lightweight Context providers for theme and auth. It supports user-scoped tasks stored in `localStorage`, protected routes, dark mode, and basic filtering/sorting.

### Quick start

Prerequisites:

- Node.js 18+ (or a current LTS)

Install and run:

```bash
npm install
npm run dev
```

Open the app at `http://localhost:5173`.

### Scripts

- `npm run dev`: start the Vite dev server
- `npm run build`: production build
- `npm run lint`: run eslint

### Project structure

```
src/
  components/
    Dashboard.jsx         # Task list, stats, filters, CRUD entrypoints
    TaskDetails.jsx       # Single task view with actions
    TaskForm.jsx          # Modal form for add/edit
    ProtectedRoute.jsx    # Route guard using UserContext
    ui/                   # Small UI primitives (button, dialog)
  contexts/
    UserContext.jsx       # Auth-lite: login/logout, user in localStorage
    ThemeContext.jsx      # Theme state + dark mode class toggling
  store/
    index.js              # Redux store + persistence middleware
    taskSlice.js          # Tasks state, reducers, selectors
  App.jsx                 # Routes + providers
  main.jsx                # App bootstrap
```

### How state is managed: Context vs Redux

This project uses both React Context and Redux Toolkit, each where it fits best:

- Theme (Context):

  - File: `src/contexts/ThemeContext.jsx`
  - Why Context: Theme is global, simple, and cross-cutting UI state. We only need a boolean-like value (`light`/`dark`) and a `toggleTheme` function. Context keeps it lightweight with minimal boilerplate. The provider also syncs the `dark` class on `document.documentElement` and persists the choice in `localStorage`.

- User/Auth (Context):

  - File: `src/contexts/UserContext.jsx`
  - Why Context: The app uses very simple auth (email/password mock) without server state. Context provides `user`, `login`, `logout`, and `loading`. It persists the user in `localStorage` and exposes a hook `useUser()` to any component that needs it. `ProtectedRoute` reads from this Context to guard routes.

- Tasks (Redux Toolkit):
  - Files: `src/store/taskSlice.js`, `src/store/index.js`
  - Why Redux: Tasks have multiple concerns: filtering, sorting, per-user scoping, and derived selectors (stats, filtered lists). Redux Toolkit provides predictable updates, memoizable selectors, and a clean separation for reducers and actions. We also attach a small persistence middleware that writes only the current user’s tasks to `localStorage`.

In short: Context handles small, app-wide settings and simple user session; Redux manages the more complex, frequently-derived, and user-scoped task data.

### Data and persistence

- All data is stored in the browser:
  - `localStorage["user"]`: current user session (from `UserContext`)
  - `localStorage["tasks_<userId>"]`: tasks for the logged-in user (via Redux middleware and `loadTasksFromStorage`)
- There’s no backend; `UserContext.login` simulates an async call.

### Notable flows

- Login → `UserContext` sets `user`, routes are unlocked via `ProtectedRoute`.
- Dashboard mounts → if the `UserContext.user` changes, Redux updates `currentUserId` and loads user-scoped tasks from storage.
- Adding/editing tasks → handled by `TaskForm.jsx`, which dispatches `addTask` or `updateTask` to Redux.
- Changing status → `moveTaskStatus` cycles states and updates `updatedAt`.
- Filtering/sorting → selectors in `taskSlice.js` compute derived lists and stats.

### Conventions

- UI styling: Tailwind utility classes.
- Code style: functional React components, hooks, early returns.
- IDs: generated incrementally per user’s task list.



### License

MIT
