import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { StatusProvider, useStatuses } from '../contexts/StatusContext'
import KanbanBoard from '../components/KanbanBoard'
import TaskEditModal from '../components/TaskEditModal'
import StatusManageModal from '../components/StatusManageModal'
import { Todo } from '../types'

const STORAGE_KEY = 'todos'

function HomeContent() {
  const { statuses, getStatusById } = useStatuses()
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodoTitle, setNewTodoTitle] = useState('')
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [statusModalOpen, setStatusModalOpen] = useState(false)

  const loadTodos = useCallback(async () => {
    try {
      const res = await fetch('/api/todos')
      const data = await res.json()
      if (Array.isArray(data)) {
        setTodos(data)
        return
      }
    } catch (e) {
      console.error('Failed to load todos', e)
    }
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setTodos(parsed)
      } catch (_) {}
    }
  }, [])

  useEffect(() => {
    loadTodos()
  }, [loadTodos])

  const normalizedTodos = (() => {
    const firstStatusId = statuses.length ? [...statuses].sort((a, b) => a.order - b.order)[0].id : 'status-1'
    return todos.map((t) => {
      if (!getStatusById(t.statusId)) {
        return { ...t, statusId: firstStatusId }
      }
      return t
    })
  })()

  const saveTodos = useCallback(async (next: Todo[]) => {
    setTodos(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    try {
      await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ todos: next }),
      })
    } catch (e) {
      console.error('Failed to save todos', e)
    }
  }, [])

  const handleTodosChange = useCallback(
    (next: Todo[]) => {
      saveTodos(next)
    },
    [saveTodos]
  )

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodoTitle.trim() || !statuses.length) return
    const sorted = [...statuses].sort((a, b) => a.order - b.order)
    const firstId = sorted[0].id
    const inFirst = normalizedTodos.filter((t) => t.statusId === firstId).length
    const newTodo: Todo = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 9),
      title: newTodoTitle.trim(),
      statusId: firstId,
      order: inFirst,
      created: new Date().toISOString().slice(0, 19).replace('T', ' '),
    }
    saveTodos([...normalizedTodos, newTodo])
    setNewTodoTitle('')
  }

  const handleSaveTodo = (todo: Todo) => {
    const next = normalizedTodos.map((t) => (t.id === todo.id ? todo : t))
    saveTodos(next)
  }

  const handleDeleteTodo = (id: string) => {
    saveTodos(normalizedTodos.filter((t) => t.id !== id))
  }

  const handleStatusDeleted = (deletedId: string, fallbackId: string) => {
    const next = normalizedTodos.map((t) =>
      t.statusId === deletedId ? { ...t, statusId: fallbackId } : t
    )
    saveTodos(next)
  }

  const firstStatusId = statuses.length
    ? [...statuses].sort((a, b) => a.order - b.order)[0].id
    : 'status-1'

  return (
    <>
      <Head>
        <title>Todo カンバン</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app">
        <header className="app-header">
          <h1>Todo カンバン</h1>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setStatusModalOpen(true)}
          >
            ステータス設定
          </button>
        </header>

        <form className="form-add" onSubmit={handleAddTodo}>
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="新しいタスクを追加..."
          />
          <button type="submit" className="btn btn-primary">追加</button>
        </form>

        <KanbanBoard
          todos={normalizedTodos}
          onTodosChange={handleTodosChange}
          onCardClick={setEditingTodo}
        />
      </div>

      {editingTodo && (
        <TaskEditModal
          todo={editingTodo}
          onClose={() => setEditingTodo(null)}
          onSave={handleSaveTodo}
          onDelete={handleDeleteTodo}
        />
      )}

      {statusModalOpen && (
        <StatusManageModal
          onClose={() => setStatusModalOpen(false)}
          defaultStatusIdForDelete={firstStatusId}
          onStatusDeleted={handleStatusDeleted}
        />
      )}

      <style jsx global>{`
        * { box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', 'Hiragino Sans', sans-serif;
          margin: 0;
          padding: 0;
          background: #f5f5f4;
          color: #1c1917;
        }
        .app {
          min-height: 100vh;
          padding: 1rem;
          max-width: 1400px;
          margin: 0 auto;
        }
        .app-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .app-header h1 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0;
          color: #292524;
        }
        .form-add {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        .form-add input {
          flex: 1;
          min-width: 0;
          padding: 0.6rem 0.75rem;
          border: 1px solid #d6d3d1;
          border-radius: 8px;
          font-size: 1rem;
        }
        .form-add input:focus {
          outline: none;
          border-color: #78716c;
        }
        .btn {
          padding: 0.6rem 1rem;
          border: 1px solid #d6d3d1;
          border-radius: 8px;
          font-size: 0.9rem;
          cursor: pointer;
          font-weight: 500;
          background: #fff;
          color: #292524;
        }
        .btn:hover { background: #fafaf9; }
        .btn-primary {
          background: #292524;
          color: #fafaf9;
          border-color: #292524;
        }
        .btn-primary:hover { background: #44403c; }
        .btn-outline {
          background: transparent;
        }
        .btn-small { padding: 0.35rem 0.6rem; font-size: 0.8rem; }
        .btn-danger { background: #dc2626; color: #fff; border-color: #dc2626; }
        .btn-danger:hover { background: #b91c1c; }
        .btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }

        .kanban-board {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
          min-height: 400px;
        }
        .kanban-column {
          flex: 0 0 280px;
          min-height: 200px;
          background: #fafaf9;
          border-radius: 10px;
          border: 1px solid #e7e5e4;
          display: flex;
          flex-direction: column;
          transition: box-shadow 0.2s;
        }
        .kanban-column-over { box-shadow: 0 0 0 2px #3b82f6; }
        .kanban-column-header {
          padding: 0.75rem 1rem;
          border-top: 4px solid #94a3b8;
          border-radius: 10px 10px 0 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 600;
          color: #292524;
        }
        .kanban-column-title { font-size: 0.95rem; }
        .kanban-column-count {
          background: #e7e5e4;
          color: #78716c;
          padding: 0.2rem 0.5rem;
          border-radius: 999px;
          font-size: 0.8rem;
        }
        .kanban-column-cards {
          flex: 1;
          padding: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .kanban-card {
          background: #fff;
          border-radius: 8px;
          border: 1px solid #e7e5e4;
          padding: 0;
          cursor: pointer;
          transition: box-shadow 0.2s;
          position: relative;
          overflow: hidden;
        }
        .kanban-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .kanban-card-handle {
          position: absolute;
          top: 4px;
          right: 4px;
          padding: 4px;
          cursor: grab;
          color: #a8a29e;
          font-size: 0.75rem;
          user-select: none;
        }
        .kanban-card-handle:active { cursor: grabbing; }
        .kanban-card-status-bar {
          height: 4px;
          width: 100%;
        }
        .kanban-card-body { padding: 0.6rem 0.75rem 0.6rem; }
        .kanban-card-title { font-weight: 500; color: #292524; }
        .kanban-card-desc {
          font-size: 0.8rem;
          color: #78716c;
          margin-top: 0.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .kanban-card-due {
          font-size: 0.75rem;
          color: #a8a29e;
          margin-top: 0.25rem;
        }
        .kanban-card-dragging .kanban-card-handle { display: none; }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }
        .modal-content {
          background: #fff;
          border-radius: 12px;
          max-width: 480px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #e7e5e4;
        }
        .modal-header h2 { margin: 0; font-size: 1.15rem; }
        .modal-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #78716c;
          line-height: 1;
          padding: 0 0.25rem;
        }
        .modal-close:hover { color: #292524; }
        .form-group {
          padding: 1rem 1.25rem;
        }
        .form-group label {
          display: block;
          font-size: 0.85rem;
          font-weight: 500;
          color: #44403c;
          margin-bottom: 0.35rem;
        }
        .form-group input, .form-group textarea {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border: 1px solid #d6d3d1;
          border-radius: 8px;
          font-size: 1rem;
        }
        .form-group textarea { resize: vertical; min-height: 60px; }
        .modal-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.5rem;
          padding: 1rem 1.25rem;
          border-top: 1px solid #e7e5e4;
        }
        .modal-actions-right { display: flex; gap: 0.5rem; }
        .status-list { padding: 0.5rem 1.25rem; }
        .status-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f5f5f4;
        }
        .status-row:last-child { border-bottom: none; }
        .status-color-dot {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          flex-shrink: 0;
        }
        .status-name { flex: 1; }
        .status-edit-name { flex: 1; padding: 0.35rem 0.5rem; border: 1px solid #d6d3d1; border-radius: 6px; }
        .status-edit-color { width: 36px; height: 28px; padding: 2px; cursor: pointer; }
      `}</style>
    </>
  )
}

export default function Home() {
  return (
    <StatusProvider>
      <HomeContent />
    </StatusProvider>
  )
}
