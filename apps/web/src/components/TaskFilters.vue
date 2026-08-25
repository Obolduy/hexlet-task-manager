<script setup lang="ts">
import { TASK_STATUS_LABELS, type TaskStatus, type User } from '../api/types'

defineProps<{
  users: User[]
  status: TaskStatus | null
  assigneeId: number | null
}>()

const emit = defineEmits<{
  'update:status': [value: TaskStatus | null]
  'update:assigneeId': [value: number | null]
}>()

const statusOptions = Object.entries(TASK_STATUS_LABELS) as [TaskStatus, string][]

function onStatusChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:status', value === '' ? null : (value as TaskStatus))
}

function onAssigneeChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:assigneeId', value === '' ? null : Number(value))
}
</script>

<template>
  <div class="task-filters">
    <select class="task-filters__select" :value="status ?? ''" @change="onStatusChange">
      <option value="">Все статусы</option>
      <option v-for="[value, label] in statusOptions" :key="value" :value="value">
        {{ label }}
      </option>
    </select>
    <select class="task-filters__select" :value="assigneeId ?? ''" @change="onAssigneeChange">
      <option value="">Все исполнители</option>
      <option v-for="user in users" :key="user.id" :value="user.id">
        {{ user.name }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.task-filters {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.task-filters__select {
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: var(--surface);
  color: inherit;
}
</style>
