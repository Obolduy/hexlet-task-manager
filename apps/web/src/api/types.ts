export type TaskStatus = 'new' | 'in_progress' | 'in_review' | 'done'

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  in_review: 'На проверке',
  done: 'Готово',
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  assigneeId: number | null
  createdAt: string
  updatedAt: string
}

export interface User {
  id: number
  name: string
  email: string
}
