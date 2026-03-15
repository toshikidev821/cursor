export interface Status {
  id: string
  name: string
  color: string
  order: number
}

export interface Todo {
  id: string
  title: string
  description?: string
  dueDate?: string
  statusId: string
  order: number
  created: string
}

export interface LegacyTodo {
  id: string
  title: string
  done?: boolean
  created: string
  description?: string
  dueDate?: string
  statusId?: string
  order?: number
}
