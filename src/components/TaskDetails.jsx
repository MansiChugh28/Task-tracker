import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import { useTheme } from '../contexts/ThemeContext'
import { selectUserTasks, deleteTask, moveTaskStatus } from '../store/taskSlice'
import TaskForm from './TaskForm'
import { Button } from '@/components/ui/button'

const statusColors = {
  done: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  todo: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  default: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

const priorityColors = {
  high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  medium: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  default: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

const statusCycle = {
  todo: 'in-progress',
  'in-progress': 'done',
  done: 'todo'
}

const TaskDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { theme, toggleTheme } = useTheme()
  const tasks = useSelector(selectUserTasks)

  const [task, setTask] = useState(null)
  const [showEditForm, setShowEditForm] = useState(false)

  useEffect(() => {
    setTask(tasks.find(t => t.id === id) || null)
  }, [id, tasks])

  const handleDeleteTask = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTask(id))
      navigate('/dashboard')
    }
  }

  const handleStatusChange = () => {
    const newStatus = statusCycle[task.status] || 'todo'
    dispatch(moveTaskStatus({ id: task.id, newStatus }))
  }

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })

  // Loading state
  if (!task && tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-lg text-gray-900 dark:text-white">Loading...</div>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Task Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            The task you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => navigate('/dashboard')}>
                ←
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Task Details
                </h1>
                <p className="text-gray-600 dark:text-gray-300">Task ID: {task.id}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <div className="flex items-center space-x-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    statusColors[task.status] || statusColors.default
                  }`}
                >
                  {task.status.replace('-', ' ')}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    priorityColors[task.priority] || priorityColors.default
                  }`}
                >
                  {task.priority}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            {/* Left Section */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    {task.title}
                  </h2>

                  <div className="flex items-center space-x-3">
                    <Button onClick={() => setShowEditForm(true)}>Edit Task</Button>

                    <Button variant="outline" onClick={handleStatusChange}>
                      {task.status === 'todo'
                        ? 'Start Task'
                        : task.status === 'in-progress'
                        ? 'Mark Complete'
                        : 'Reopen Task'}
                    </Button>

                    <Button
                      variant="outline"
                      className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      onClick={handleDeleteTask}
                    >
                      Delete Task
                    </Button>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-6 whitespace-pre-wrap">
                  {task.description}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Status
                    </h3>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        statusColors[task.status] || statusColors.default
                      }`}
                    >
                      {task.status.replace('-', ' ')}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Priority
                    </h3>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        priorityColors[task.priority] || priorityColors.default
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Task Details
                </h3>
                <dl className="space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Task ID
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white font-mono">
                      {task.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Created
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                      {formatDate(task.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Last Updated
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                      {formatDate(task.updatedAt)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Form Modal */}
      {showEditForm && <TaskForm task={task} onClose={() => setShowEditForm(false)} />}
    </div>
  )
}

export default TaskDetails
