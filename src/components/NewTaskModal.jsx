import { useId, useRef, useState } from 'react'
import Button from './Button'
import Input from './Input'
import Modal from './Modal'
import { bucketForDate, formatDueLabel } from '../utils/dates.js'

// Shared styling for the native <select>/<input> boxes so they match Input.
const fieldClass =
  'w-full h-10 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 ' +
  'text-sm text-gray-900 dark:text-white px-3.5 transition-all duration-150 ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';

const EMPTY_FORM = { title: '', priority: 'medium', project: 'General', dueDate: '' }

// The one task form, used for both creating and editing. Lifted out of the
// Todos page so every "New task" button (sidebar, dashboard, todos) and every
// card's edit action opens the same thing. The parent remounts it per open
// (via `key`), so form state initializes fresh from `task` each time.
export default function NewTaskModal({ open, onClose, onCreate, onUpdate, onDelete, task }) {
  const isEdit = Boolean(task)
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title ?? '',
          priority: task.priority ?? 'medium',
          project: task.project ?? 'General',
          dueDate: task.dueDate ?? '',
        }
      : EMPTY_FORM,
  )
  const [error, setError] = useState('')
  const titleRef = useRef(null)
  const errorId = useId()

  const updateField = (key) => (e) => {
    const { value } = e.target
    setForm((f) => ({ ...f, [key]: value }))
    if (key === 'title' && error) setError('')
  }

  const submit = () => {
    const title = form.title.trim()
    if (!title) {
      setError('Give your task a title.')
      titleRef.current?.focus()
      return
    }

    // Derive the display label and bucket so other screens that read `due`
    // and `bucket` keep working without knowing about structured dates.
    const payload = {
      title,
      priority: form.priority,
      project: form.project.trim() || 'General',
      dueDate: form.dueDate || null,
      due: form.dueDate ? formatDueLabel(form.dueDate) : 'No date',
      bucket: bucketForDate(form.dueDate),
    }

    if (isEdit) onUpdate({ ...task, ...payload })
    else onCreate(payload)
    onClose()
  }

  const remove = () => {
    onDelete(task.id)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            {isEdit && (
              <Button
                variant="ghost"
                onClick={remove}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={submit}>
              {isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Title</label>
          <Input
            id="task-title"
            ref={titleRef}
            placeholder="What needs doing?"
            value={form.title}
            onChange={updateField('title')}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
          />
          {error && (
            <p id={errorId} className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="task-priority" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Priority</label>
            <select id="task-priority" className={fieldClass} value={form.priority} onChange={updateField('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label htmlFor="task-due" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Due date</label>
            <input
              id="task-due"
              type="date"
              className={fieldClass}
              value={form.dueDate}
              onChange={updateField('dueDate')}
            />
          </div>
        </div>

        <div>
          <label htmlFor="task-project" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Project</label>
          <Input id="task-project" placeholder="e.g. Q3 Launch" value={form.project} onChange={updateField('project')} />
        </div>
      </div>
    </Modal>
  )
}
