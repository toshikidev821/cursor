import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Todo } from '../types'

interface KanbanCardProps {
  todo: Todo
  statusColor: string
  onClick: () => void
}

export default function KanbanCard({ todo, statusColor, onClick }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: todo.id })

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  }

  const dueLabel = todo.dueDate
    ? new Date(todo.dueDate).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
    : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="kanban-card"
      onClick={onClick}
    >
      <div
        className="kanban-card-handle"
        {...listeners}
        {...attributes}
        onClick={(e) => e.stopPropagation()}
        aria-label="ドラッグして移動"
      >
        ⋮⋮
      </div>
      <div
        className="kanban-card-status-bar"
        style={{ backgroundColor: statusColor }}
      />
      <div className="kanban-card-body">
        <div className="kanban-card-title">{todo.title}</div>
        {todo.description && (
          <div className="kanban-card-desc">{todo.description}</div>
        )}
        {dueLabel && (
          <div className="kanban-card-due">期限: {dueLabel}</div>
        )}
      </div>
    </div>
  )
}
