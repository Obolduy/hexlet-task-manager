import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskFilters from '../src/components/TaskFilters.vue'
import type { User } from '../src/api/types'

const users: User[] = [
  { id: 1, name: 'Алина Петрова', email: 'alina@example.com' },
  { id: 2, name: 'Дмитрий Соколов', email: 'dmitry@example.com' },
]

describe('TaskFilters', () => {
  it('renders an option per status and per user', () => {
    const wrapper = mount(TaskFilters, {
      props: { users, status: null, assigneeId: null },
    })

    const [statusSelect, assigneeSelect] = wrapper.findAll('select')
    expect(statusSelect.findAll('option')).toHaveLength(5) // "все" + 4 статуса
    expect(assigneeSelect.findAll('option')).toHaveLength(3) // "все" + 2 пользователя
    expect(assigneeSelect.text()).toContain('Алина Петрова')
    expect(assigneeSelect.text()).toContain('Дмитрий Соколов')
  })

  it('emits update:status when the status select changes', async () => {
    const wrapper = mount(TaskFilters, {
      props: { users, status: null, assigneeId: null },
    })

    const [statusSelect] = wrapper.findAll('select')
    await statusSelect.setValue('in_progress')

    expect(wrapper.emitted('update:status')?.[0]).toEqual(['in_progress'])
  })

  it('emits update:assigneeId with a number when the assignee select changes', async () => {
    const wrapper = mount(TaskFilters, {
      props: { users, status: null, assigneeId: null },
    })

    const [, assigneeSelect] = wrapper.findAll('select')
    await assigneeSelect.setValue('2')

    expect(wrapper.emitted('update:assigneeId')?.[0]).toEqual([2])
  })

  it('emits null when a select is reset to the "all" option', async () => {
    const wrapper = mount(TaskFilters, {
      props: { users, status: 'in_progress', assigneeId: 1 },
    })

    const [statusSelect, assigneeSelect] = wrapper.findAll('select')
    await statusSelect.setValue('')
    await assigneeSelect.setValue('')

    expect(wrapper.emitted('update:status')?.[0]).toEqual([null])
    expect(wrapper.emitted('update:assigneeId')?.[0]).toEqual([null])
  })
})
