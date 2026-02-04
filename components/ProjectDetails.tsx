'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Modal from './Modal'
import NotesModal from './NotesModal'

// Helper to format dates consistently (avoids hydration mismatch)
function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toISOString().split('T')[0] // YYYY-MM-DD format
}

interface User {
  id: string
  name: string
  email: string
}

interface Task {
  id: string
  name: string
  status: string
  dueDate: Date | null
  description: string | null
  assignee: User | null
  createdBy: User
  createdAt: Date
}

interface Contact {
  id: string
  name: string
  role: string | null
  email: string | null
  phone: string | null
  notes: string | null
}

interface DocumentLink {
  id: string
  label: string
  url: string
}

interface Project {
  id: string
  name: string
  description: string | null
  status: string
  notes: unknown
  tasks: Task[]
  contacts: Contact[]
  documentLinks: DocumentLink[]
}

interface ProjectDetailsProps {
  project: Project
  users: User[]
  currentUserId: string
}

const statusColors: Record<string, string> = {
  active: 'bg-white text-black',
  on_hold: 'bg-gray-600 text-white',
  complete: 'bg-gray-800 text-gray-400',
}

const statusLabels: Record<string, string> = {
  active: 'Active',
  on_hold: 'On Hold',
  complete: 'Complete',
}

const taskStatusConfig: Record<string, { color: string; label: string; bgColor: string }> = {
  not_started: { color: 'bg-red-500', label: 'Not Started', bgColor: 'bg-red-500/20' },
  in_progress: { color: 'bg-orange-500', label: 'In Progress', bgColor: 'bg-orange-500/20' },
  nearly_done: { color: 'bg-yellow-400', label: 'Nearly Done', bgColor: 'bg-yellow-400/20' },
  completed: { color: 'bg-green-500', label: 'Completed', bgColor: 'bg-green-500/20' },
}

export default function ProjectDetails({
  project,
  users,
  currentUserId,
}: ProjectDetailsProps) {
  const router = useRouter()

  // Modal states
  const [showEditProjectModal, setShowEditProjectModal] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showContactModal, setShowContactModal] = useState(false)
  const [showLinkForm, setShowLinkForm] = useState(false)
  const [showNotesModal, setShowNotesModal] = useState(false)

  // Edit states
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Project edit form state
  const [projectForm, setProjectForm] = useState({
    name: project.name,
    description: project.description || '',
    status: project.status,
  })

  // Task form state
  const [taskForm, setTaskForm] = useState({
    name: '',
    status: 'not_started',
    dueDate: '',
    assigneeId: '',
    description: '',
  })

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    notes: '',
  })

  const handleDeleteProject = async () => {
    if (!confirm('Are you sure you want to delete this project? This will also delete all tasks, contacts, and document links.')) {
      return
    }

    setDeleting(true)
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Delete error:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm),
      })

      if (res.ok) {
        setShowEditProjectModal(false)
        router.refresh()
      }
    } catch (error) {
      console.error('Update project error:', error)
    }
  }

  const openTaskModal = (task?: Task) => {
    if (task) {
      setSelectedTask(task)
      setTaskForm({
        name: task.name,
        status: task.status,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        assigneeId: task.assignee?.id || '',
        description: task.description || '',
      })
    } else {
      setSelectedTask(null)
      setTaskForm({
        name: '',
        status: 'not_started',
        dueDate: '',
        assigneeId: currentUserId, // Default to current user
        description: '',
      })
    }
    setShowTaskModal(true)
  }

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = selectedTask ? `/api/tasks/${selectedTask.id}` : '/api/tasks'
      const method = selectedTask ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...taskForm,
          projectId: project.id,
        }),
      })

      if (res.ok) {
        setShowTaskModal(false)
        setSelectedTask(null)
        router.refresh()
      }
    } catch (error) {
      console.error('Save task error:', error)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setShowTaskModal(false)
        setSelectedTask(null)
        router.refresh()
      }
    } catch (error) {
      console.error('Delete task error:', error)
    }
  }

  const openContactModal = (contact?: Contact) => {
    if (contact) {
      setSelectedContact(contact)
      setContactForm({
        name: contact.name,
        role: contact.role || '',
        email: contact.email || '',
        phone: contact.phone || '',
        notes: contact.notes || '',
      })
    } else {
      setSelectedContact(null)
      setContactForm({
        name: '',
        role: '',
        email: '',
        phone: '',
        notes: '',
      })
    }
    setShowContactModal(true)
  }

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = selectedContact ? `/api/contacts/${selectedContact.id}` : '/api/contacts'
      const method = selectedContact ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...contactForm,
          projectId: project.id,
        }),
      })

      if (res.ok) {
        setShowContactModal(false)
        setSelectedContact(null)
        router.refresh()
      }
    } catch (error) {
      console.error('Save contact error:', error)
    }
  }

  const handleDeleteContact = async (contactId: string) => {
    if (!confirm('Delete this contact?')) return

    try {
      const res = await fetch(`/api/contacts/${contactId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setShowContactModal(false)
        setSelectedContact(null)
        router.refresh()
      }
    } catch (error) {
      console.error('Delete contact error:', error)
    }
  }

  const handleCreateLink = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/document-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: formData.get('label'),
          url: formData.get('url'),
          projectId: project.id,
        }),
      })

      if (res.ok) {
        setShowLinkForm(false)
        router.refresh()
      }
    } catch (error) {
      console.error('Create link error:', error)
    }
  }

  const handleDeleteLink = async (linkId: string) => {
    if (!confirm('Delete this link?')) return

    try {
      const res = await fetch(`/api/document-links/${linkId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        router.refresh()
      }
    } catch (error) {
      console.error('Delete link error:', error)
    }
  }

  const handleSaveNotes = async (content: unknown) => {
    const res = await fetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: content }),
    })

    if (res.ok) {
      router.refresh()
    } else {
      throw new Error('Failed to save notes')
    }
  }

  // Helper to get notes preview text
  const getNotesPreview = () => {
    if (!project.notes) return null

    const notes = project.notes as { content?: Array<{ type: string; content?: Array<{ text?: string }> }> }
    if (!notes.content) return null

    // Extract text from the first few blocks
    const textParts: string[] = []
    for (const block of notes.content.slice(0, 3)) {
      if (block.content) {
        for (const item of block.content) {
          if (item.text) {
            textParts.push(item.text)
          }
        }
      }
    }

    const preview = textParts.join(' ').slice(0, 150)
    return preview ? (preview.length >= 150 ? preview + '...' : preview) : null
  }

  return (
    <div className="space-y-8">
      {/* Project Header - Simple layout */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold text-white">{project.name}</h1>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[project.status]}`}>
            {statusLabels[project.status]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditProjectModal(true)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Edit project"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            onClick={handleDeleteProject}
            disabled={deleting}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
            title="Delete project"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {project.description && (
        <p className="text-gray-400 -mt-4">{project.description}</p>
      )}

      {/* Tasks Section */}
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-white">Tasks</h2>
          <button
            onClick={() => openTaskModal()}
            className="px-3 py-1.5 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
          >
            Add Task
          </button>
        </div>

        {project.tasks.length === 0 ? (
          <p className="text-gray-500 text-center py-6">No tasks yet.</p>
        ) : (
          <div className="space-y-3">
            {project.tasks.map((task) => {
              const config = taskStatusConfig[task.status] || taskStatusConfig.not_started
              return (
                <div
                  key={task.id}
                  onClick={() => openTaskModal(task)}
                  className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 cursor-pointer transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-white truncate">{task.name}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-sm text-gray-400">
                      {task.assignee && <span>{task.assignee.name}</span>}
                      {task.dueDate && (
                        <span>Due: {formatDate(task.dueDate)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <span className={`text-xs px-2 py-1 rounded ${config.bgColor} ${config.color.replace('bg-', 'text-').replace('-500', '-400').replace('-400', '-300')}`}>
                      {config.label}
                    </span>
                    <div className={`w-4 h-4 rounded-full ${config.color}`} title={config.label} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Notes Section */}
      <div
        onClick={() => setShowNotesModal(true)}
        className="bg-gray-900 rounded-lg p-6 border border-gray-800 hover:border-gray-700 cursor-pointer transition-colors"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h2 className="text-lg font-medium text-white">Notes</h2>
          </div>
          <span className="text-sm text-gray-500">Click to edit</span>
        </div>

        {getNotesPreview() ? (
          <p className="text-gray-400 text-sm line-clamp-3">{getNotesPreview()}</p>
        ) : (
          <p className="text-gray-500 text-center py-4">No notes yet. Click to add notes...</p>
        )}
      </div>

      {/* Document Links */}
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-white">Document Links</h2>
          <button
            onClick={() => setShowLinkForm(true)}
            className="px-3 py-1.5 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
          >
            Add Link
          </button>
        </div>

        {showLinkForm && (
          <form
            onSubmit={handleCreateLink}
            className="mb-6 p-4 border border-gray-700 rounded-lg bg-gray-800"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-300">Label *</label>
                <input
                  type="text"
                  name="label"
                  required
                  placeholder="e.g., Project Brief"
                  className="mt-1 block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">URL *</label>
                <input
                  type="url"
                  name="url"
                  required
                  placeholder="https://..."
                  className="mt-1 block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLinkForm(false)}
                className="px-3 py-1.5 text-sm font-medium text-gray-300 bg-gray-900 border border-gray-700 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
              >
                Add Link
              </button>
            </div>
          </form>
        )}

        {project.documentLinks.length === 0 ? (
          <p className="text-gray-500 text-center py-6">No document links yet.</p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {project.documentLinks.map((link) => (
              <li key={link.id} className="py-3 flex items-center justify-between">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-gray-300 hover:underline"
                >
                  {link.label}
                </a>
                <button
                  onClick={() => handleDeleteLink(link.id)}
                  className="text-sm text-gray-400 hover:text-red-400 transition-colors"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Client Info Section */}
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-white">Client Info</h2>
          <button
            onClick={() => openContactModal()}
            className="px-3 py-1.5 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
          >
            Add Contact
          </button>
        </div>

        {project.contacts.length === 0 ? (
          <p className="text-gray-500 text-center py-6">No contacts yet.</p>
        ) : (
          <div className="space-y-3">
            {project.contacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => openContactModal(contact)}
                className="p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{contact.name}</span>
                      {contact.role && (
                        <span className="text-sm text-gray-400">({contact.role})</span>
                      )}
                    </div>
                    <div className="mt-1 space-y-0.5 text-sm text-gray-400">
                      {contact.email && <div>{contact.email}</div>}
                      {contact.phone && <div>{contact.phone}</div>}
                      {contact.notes && <div className="text-gray-500 mt-1">{contact.notes}</div>}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteContact(contact.id)
                    }}
                    className="ml-4 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete contact"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Project Modal */}
      <Modal
        isOpen={showEditProjectModal}
        onClose={() => setShowEditProjectModal(false)}
        title="Edit Project"
        size="md"
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Project Name *
            </label>
            <input
              type="text"
              value={projectForm.name}
              onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
              required
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              rows={3}
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Status
            </label>
            <select
              value={projectForm.status}
              onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white focus:outline-none focus:ring-white focus:border-white"
            >
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
              <option value="complete">Complete</option>
            </select>
          </div>
          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={handleDeleteProject}
              disabled={deleting}
              className="px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete Project'}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEditProjectModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-700 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Task Modal - Document Style */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false)
          setSelectedTask(null)
        }}
        title=""
        size="lg"
      >
        <form onSubmit={handleSaveTask} className="flex flex-col min-h-[400px]">
          {/* Task Title - Document style */}
          <input
            type="text"
            value={taskForm.name}
            onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
            placeholder="Task name..."
            required
            autoFocus={!selectedTask}
            className="w-full text-2xl font-semibold text-white bg-transparent border-none outline-none placeholder-gray-600 mb-6"
          />

          {/* Meta Info Row */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            {/* Status Dropdown */}
            <div className="relative group">
              <button
                type="button"
                onClick={(e) => {
                  const select = e.currentTarget.nextElementSibling as HTMLSelectElement
                  select?.focus()
                  select?.click()
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  taskStatusConfig[taskForm.status]?.bgColor || 'bg-gray-700'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${taskStatusConfig[taskForm.status]?.color || 'bg-gray-500'}`} />
                <span className="text-gray-200">{taskStatusConfig[taskForm.status]?.label || 'Status'}</span>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <select
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="nearly_done">Nearly Done</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Assignee Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  const select = e.currentTarget.nextElementSibling as HTMLSelectElement
                  select?.focus()
                  select?.click()
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-gray-800 hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-gray-300">
                  {taskForm.assigneeId
                    ? users.find(u => u.id === taskForm.assigneeId)?.name || 'Assignee'
                    : 'Unassigned'}
                </span>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <select
                value={taskForm.assigneeId}
                onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  const input = e.currentTarget.nextElementSibling as HTMLInputElement
                  input?.showPicker?.()
                  input?.focus()
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-gray-800 hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-gray-300">
                  {taskForm.dueDate || 'No due date'}
                </span>
                {taskForm.dueDate && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setTaskForm({ ...taskForm, dueDate: '' })
                    }}
                    className="text-gray-500 hover:text-gray-300"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </button>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Description - Open writing area */}
          <div className="flex-1 mb-6">
            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Add a description..."
              className="w-full h-full min-h-[200px] text-gray-300 bg-transparent border-none outline-none resize-none placeholder-gray-600 leading-relaxed"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-800">
            <div className="flex items-center gap-4">
              {selectedTask && (
                <>
                  <span className="text-xs text-gray-500">
                    Created by {selectedTask.createdBy.name} on {formatDate(selectedTask.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(selectedTask.id)}
                    className="text-xs text-gray-500 hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowTaskModal(false)
                  setSelectedTask(null)
                }}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
              >
                {selectedTask ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Contact Modal */}
      <Modal
        isOpen={showContactModal}
        onClose={() => {
          setShowContactModal(false)
          setSelectedContact(null)
        }}
        title={selectedContact ? 'Edit Contact' : 'New Contact'}
        size="md"
      >
        <form onSubmit={handleSaveContact} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              required
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Role / Title
            </label>
            <input
              type="text"
              value={contactForm.role}
              onChange={(e) => setContactForm({ ...contactForm, role: e.target.value })}
              placeholder="e.g., Project Manager"
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              value={contactForm.notes}
              onChange={(e) => setContactForm({ ...contactForm, notes: e.target.value })}
              rows={2}
              className="block w-full px-3 py-2 border border-gray-700 rounded-md bg-black text-white placeholder-gray-500 focus:outline-none focus:ring-white focus:border-white"
            />
          </div>
          <div className="flex justify-between pt-4">
            {selectedContact ? (
              <button
                type="button"
                onClick={() => handleDeleteContact(selectedContact.id)}
                className="px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
              >
                Delete Contact
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowContactModal(false)
                  setSelectedContact(null)
                }}
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 border border-gray-700 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-black bg-white rounded-md hover:bg-gray-200 transition-colors"
              >
                {selectedContact ? 'Save Changes' : 'Add Contact'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Notes Modal */}
      <NotesModal
        isOpen={showNotesModal}
        onClose={() => setShowNotesModal(false)}
        projectId={project.id}
        projectName={project.name}
        initialContent={project.notes}
        onSave={handleSaveNotes}
      />
    </div>
  )
}
