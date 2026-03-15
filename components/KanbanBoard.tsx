import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { Status, Todo } from '../types'
import { useStatuses } from '../contexts/StatusContext'
import KanbanColumn from './KanbanColumn'
import KanbanCard from './KanbanCard'

interface KanbanBoardProps {
  todos: Todo[]
  onTodosChange: (todos: Todo[]) => void
  onCardClick: (todo: Todo) => void
}

export default function KanbanBoard({ todos, onTodosChange, onCardClick }: KanbanBoardProps) {
  const { statuses, getStatusById } = useStatuses()
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 5 } })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const todo = todos.find((t) => t.id === activeId)
    if (!todo) return

    const statusIds = new Set(statuses.map((s) => s.id))
    const isOverColumn = statusIds.has(overId)

    if (isOverColumn) {
      const targetStatusId = overId
      if (todo.statusId === targetStatusId) return
      const inTarget = todos.filter((t) => t.statusId === targetStatusId)
      const newOrder = inTarget.length
      const next = todos.map((t) =>
        t.id === activeId
          ? { ...t, statusId: targetStatusId, order: newOrder }
          : t
      )
      onTodosChange(next)
      return
    }

    const overTodo = todos.find((t) => t.id === overId)
    if (!overTodo) return

    if (todo.statusId === overTodo.statusId) {
      const inStatus = todos.filter((t) => t.statusId === todo.statusId).sort((a, b) => a.order - b.order)
      const oldIdx = inStatus.findIndex((t) => t.id === activeId)
      const newIdx = inStatus.findIndex((t) => t.id === overId)
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return
      const reordered = [...inStatus]
      const [removed] = reordered.splice(oldIdx, 1)
      reordered.splice(newIdx, 0, removed)
      const orderMap = new Map(reordered.map((t, i) => [t.id, i]))
      const next = todos.map((t) => {
        if (t.statusId !== todo.statusId) return t
        return { ...t, order: orderMap.get(t.id) ?? t.order }
      })
      onTodosChange(next)
    } else {
      const inTarget = todos.filter((t) => t.statusId === overTodo.statusId).sort((a, b) => a.order - b.order)
      const newIdx = inTarget.findIndex((t) => t.id === overId)
      const newOrder = newIdx >= 0 ? newIdx : inTarget.length
      const next = todos.map((t) => {
        if (t.id === activeId) {
          return { ...t, statusId: overTodo.statusId, order: newOrder }
        }
        if (t.statusId === overTodo.statusId && t.order >= newOrder) {
          return { ...t, order: t.order + 1 }
        }
        return t
      })
      onTodosChange(next)
    }
  }

  const activeTodo = activeId ? todos.find((t) => t.id === activeId) : null
  const activeStatus = activeTodo ? getStatusById(activeTodo.statusId) : null

  const sortedStatuses = [...statuses].sort((a, b) => a.order - b.order)

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {sortedStatuses.map((status) => (
          <KanbanColumn
            key={status.id}
            status={status}
            todos={todos.filter((t) => t.statusId === status.id)}
            onCardClick={onCardClick}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTodo && activeStatus ? (
          <div
            className="kanban-card kanban-card-dragging"
            style={{ opacity: 0.9, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
          >
            <div
              className="kanban-card-status-bar"
              style={{ backgroundColor: activeStatus.color }}
            />
            <div className="kanban-card-body">
              <div className="kanban-card-title">{activeTodo.title}</div>
              {activeTodo.description && (
                <div className="kanban-card-desc">{activeTodo.description}</div>
              )}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
