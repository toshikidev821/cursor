import { useDroppable } from '@dnd-kit/core'
import { Status, Todo } from '../types'
import KanbanCard from './KanbanCard'

interface KanbanColumnProps {
  status: Status
  todos: Todo[]
  onCardClick: (todo: Todo) => void
}

export default function KanbanColumn({ status, todos, onCardClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status.id })

  const sortedTodos = [...todos].sort((a, b) => a.order - b.order)

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${isOver ? 'kanban-column-over' : ''}`}
    >
      <div
        className="kanban-column-header"
        style={{ borderTopColor: status.color }}
      >
        <span className="kanban-column-title">{status.name}</span>
        <span className="kanban-column-count">{sortedTodos.length}</span>
      </div>
      <div className="kanban-column-cards">
        {sortedTodos.map((todo) => (
          <KanbanCard
            key={todo.id}
            todo={todo}
            statusColor={status.color}
            onClick={() => onCardClick(todo)}
          />
        ))}
      </div>
    </div>
  )
}
