import { useState, useEffect } from 'react'
import { Status } from '../types'
import { useStatuses } from '../contexts/StatusContext'

interface StatusManageModalProps {
  onClose: () => void
  defaultStatusIdForDelete: string
  onStatusDeleted?: (deletedStatusId: string, fallbackStatusId: string) => void
}

function generateId() {
  return 'status-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

export default function StatusManageModal({ onClose, defaultStatusIdForDelete, onStatusDeleted }: StatusManageModalProps) {
  const { statuses, saveStatuses } = useStatuses()
  const [list, setList] = useState<Status[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('#94a3b8')

  useEffect(() => {
    setList([...statuses].sort((a, b) => a.order - b.order))
  }, [statuses])

  const handleAdd = () => {
    const newStatus: Status = {
      id: generateId(),
      name: '新しいステータス',
      color: '#94a3b8',
      order: list.length,
    }
    setList([...list, newStatus])
    setEditingId(newStatus.id)
    setEditName(newStatus.name)
    setEditColor(newStatus.color)
  }

  const startEdit = (s: Status) => {
    setEditingId(s.id)
    setEditName(s.name)
    setEditColor(s.color)
  }

  const applyEdit = () => {
    if (!editingId) return
    const next = list.map((s) =>
      s.id === editingId ? { ...s, name: editName.trim() || s.name, color: editColor } : s
    )
    setList(next)
    saveStatuses(next)
    setEditingId(null)
  }

  const handleDelete = (id: string) => {
    if (list.length <= 1) {
      alert('ステータスは1つ以上必要です。')
      return
    }
    if (!window.confirm('このステータスを削除しますか？該当するタスクは最初のステータスに移ります。')) return
    const fallbackId = list.find((s) => s.id !== id)?.id ?? defaultStatusIdForDelete
    const nextList = list.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i }))
    setList(nextList)
    saveStatuses(nextList)
    onStatusDeleted?.(id, fallbackId)
    setEditingId(null)
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>ステータスを管理</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <div className="status-list">
          {list.map((s) => (
            <div key={s.id} className="status-row">
              {editingId === s.id ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="status-edit-name"
                  />
                  <input
                    type="color"
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                    className="status-edit-color"
                  />
                  <button type="button" className="btn btn-small" onClick={applyEdit}>
                    OK
                  </button>
                </>
              ) : (
                <>
                  <span
                    className="status-color-dot"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="status-name">{s.name}</span>
                  <button type="button" className="btn btn-small" onClick={() => startEdit(s)}>
                    編集
                  </button>
                  <button
                    type="button"
                    className="btn btn-small btn-danger"
                    onClick={() => handleDelete(s.id)}
                    disabled={list.length <= 1}
                  >
                    削除
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={handleAdd}>
            ＋ ステータスを追加
          </button>
        </div>
      </div>
    </div>
  )
}
