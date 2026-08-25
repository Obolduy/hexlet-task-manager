import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TaskScreen from '../src/components/TaskScreen.vue'
import TaskFilters from '../src/components/TaskFilters.vue'
import * as tasksApi from '../src/api/tasks'
import * as usersApi from '../src/api/users'
import type { User } from '../src/api/types'

vi.mock('../src/api/tasks')
vi.mock('../src/api/users')

const users: User[] = [{ id: 1, name: 'Алина Петрова', email: 'alina@example.com' }]

describe('TaskScreen', () => {
  it('refetches tasks with the selected filters when they change', async () => {
    vi.mocked(tasksApi.fetchTasks).mockResolvedValue([])
    vi.mocked(usersApi.fetchUsers).mockResolvedValue(users)

    const wrapper = mount(TaskScreen)
    await flushPromises()

    expect(tasksApi.fetchTasks).toHaveBeenCalledWith({ status: null, assigneeId: null })

    const filters = wrapper.findComponent(TaskFilters)
    filters.vm.$emit('update:status', 'in_progress')
    await flushPromises()

    expect(tasksApi.fetchTasks).toHaveBeenLastCalledWith({
      status: 'in_progress',
      assigneeId: null,
    })

    filters.vm.$emit('update:assigneeId', 1)
    await flushPromises()

    expect(tasksApi.fetchTasks).toHaveBeenLastCalledWith({
      status: 'in_progress',
      assigneeId: 1,
    })
  })
})
