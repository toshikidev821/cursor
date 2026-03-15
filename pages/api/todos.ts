import { NextApiRequest, NextApiResponse } from 'next'
import fs from 'fs'
import path from 'path'
import { Todo, LegacyTodo } from '../../types'

const dataFilePath = path.join(process.cwd(), 'data', 'todos.json')
const statusesPath = path.join(process.cwd(), 'data', 'statuses.json')

function ensureDataDir() {
  const dataDir = path.dirname(dataFilePath)
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

function readStatusIds(): { firstId: string; doneId: string } {
  if (!fs.existsSync(statusesPath)) {
    return { firstId: 'status-1', doneId: 'status-3' }
  }
  const statuses = JSON.parse(fs.readFileSync(statusesPath, 'utf8'))
  const sorted = [...statuses].sort((a: { order: number }, b: { order: number }) => a.order - b.order)
  return {
    firstId: sorted[0]?.id ?? 'status-1',
    doneId: sorted[sorted.length - 1]?.id ?? 'status-3',
  }
}

function migrateTodo(item: LegacyTodo, index: number, firstId: string, doneId: string): Todo {
  if (typeof item.statusId === 'string' && typeof item.order === 'number') {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      dueDate: item.dueDate,
      statusId: item.statusId,
      order: item.order,
      created: item.created,
    }
  }
  const done = !!item.done
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    dueDate: item.dueDate,
    statusId: done ? doneId : firstId,
    order: index,
    created: item.created,
  }
}

function readTodos(): Todo[] {
  if (!fs.existsSync(dataFilePath)) {
    return []
  }
  const raw = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'))
  const items = Array.isArray(raw) ? raw : []
  const { firstId, doneId } = readStatusIds()
  return items.map((item: LegacyTodo, index: number) => migrateTodo(item, index, firstId, doneId))
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      res.status(200).json(readTodos())
    } else if (req.method === 'POST') {
      const { todos } = req.body as { todos: Todo[] }
      if (!Array.isArray(todos)) {
        res.status(400).json({ error: 'todos array required' })
        return
      }
      ensureDataDir()
      fs.writeFileSync(dataFilePath, JSON.stringify(todos, null, 2))
      res.status(200).json({ success: true })
    } else {
      res.setHeader('Allow', ['GET', 'POST'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
    }
  } catch (error) {
    console.error('API Error:', error)
    res.status(500).json({ error: 'Internal Server Error' })
  }
}
