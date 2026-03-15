import { useState, useEffect } from 'react'
import { Todo } from '../types'

interface TaskEditModalProps {
  todo: Todo | null
  onClose: () => void
  onSave: (todo: Todo) => void
  onDelete: (id: string) => void
}

export default function TaskEditModal({ todo, onClose, onSave, onDelete }: TaskEditModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')

  useEffect(() => {
    if (todo) {
      setTitle(todo.title)
      setDescription(todo.description ?? '')
      setDueDate(todo.dueDate ? todo.dueDate.slice(0, 10) : '')
    }
  }, [todo])

  if (!todo) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      ...todo,
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate: dueDate || undefined,
    })
    onClose()
  }

  const handleDelete = () => {
    if (window.confirm('このタスクを削除しますか？')) {
      onDelete(todo.id)
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>タスクを編集</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="task-title">タイトル</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タイトル"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="task-desc">詳細（任意）</label>
            <textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="詳細説明"
              rows={3}
            />
          </div>
          <div className="form-group">
            <label htmlFor="task-due">期限（任意）</label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              削除
            </button>
            <div className="modal-actions-right">
              <button type="button" className="btn" onClick={onClose}>
                キャンセル
              </button>
              <button type="submit" className="btn btn-primary">
                保存
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
