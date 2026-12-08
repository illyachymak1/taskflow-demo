<template>
  <f7-page name="d1">
    <f7-navbar title="TaskFlow D1" back-link="Назад" />

    <div class="d1-container">
      <h2>Серверна база даних D1</h2>

      <p v-if="loading">Завантаження...</p>
      <p v-if="error" class="error-message">{{ error }}</p>
      <p v-if="message" class="success-message">{{ message }}</p>

      <button @click="loadData">Оновити дані</button>

      <section>
        <h3>Проєкти</h3>

        <form @submit.prevent="saveProject">
          <input
            v-model="projectForm.name"
            placeholder="Назва проєкту"
            required
          />

          <textarea
            v-model="projectForm.description"
            placeholder="Опис проєкту"
          ></textarea>

          <button type="submit">
            {{ editingProject ? 'Зберегти зміни' : 'Створити проєкт' }}
          </button>

          <button
            v-if="editingProject"
            type="button"
            @click="resetProject"
          >
            Скасувати
          </button>
        </form>

        <p v-if="!projects.length">Проєктів немає</p>

        <div
          v-for="project in projects"
          :key="project.id"
          class="record"
        >
          <strong>{{ project.name }}</strong>
          <p>{{ project.description }}</p>

          <button @click="editProject(project)">
            Редагувати
          </button>

          <button @click="removeProject(project.id)">
            Видалити
          </button>
        </div>
      </section>

      <section>
        <h3>Завдання</h3>

        <form @submit.prevent="saveTask">
          <input
            v-model="taskForm.title"
            placeholder="Назва завдання"
            required
          />

          <textarea
            v-model="taskForm.description"
            placeholder="Опис завдання"
          ></textarea>

          <label>Статус</label>

          <select v-model="taskForm.status">
            <option value="todo">Заплановано</option>
            <option value="in_progress">У процесі</option>
            <option value="done">Виконано</option>
          </select>

          <label>Пріоритет</label>

          <select v-model="taskForm.priority">
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>

          <label>Проєкт</label>

          <select v-model="taskForm.projectId">
            <option :value="null">Без проєкту</option>

            <option
              v-for="project in projects"
              :key="project.id"
              :value="project.id"
            >
              {{ project.name }}
            </option>
          </select>

          <button type="submit">
            {{ editingTask ? 'Зберегти зміни' : 'Створити завдання' }}
          </button>

          <button
            v-if="editingTask"
            type="button"
            @click="resetTask"
          >
            Скасувати
          </button>
        </form>
      </section>

      <section>
        <h3>Пошук і фільтрація</h3>

        <input
          v-model="search"
          placeholder="Пошук за назвою"
        />

        <select v-model="statusFilter">
          <option value="">Усі статуси</option>
          <option value="todo">Заплановано</option>
          <option value="in_progress">У процесі</option>
          <option value="done">Виконано</option>
        </select>

        <button @click="loadData">Застосувати</button>
        <button @click="resetFilters">Скинути</button>

        <h3>Список завдань</h3>

        <p v-if="!tasks.length">Завдань немає</p>

        <div
          v-for="task in tasks"
          :key="task.id"
          class="record"
        >
          <strong>{{ task.title }}</strong>

          <p>{{ task.description }}</p>
          <p>Статус: {{ statusName(task.status) }}</p>
          <p>Пріоритет: {{ priorityName(task.priority) }}</p>
          <p>Проєкт: {{ projectName(task.projectId) }}</p>

          <button @click="editTask(task)">
            Редагувати
          </button>

          <button @click="removeTask(task.id)">
            Видалити
          </button>
        </div>
      </section>
    </div>
  </f7-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskflowApi.js'

const projects = ref([])
const tasks = ref([])

const loading = ref(false)
const error = ref('')
const message = ref('')

const search = ref('')
const statusFilter = ref('')

const editingProject = ref(null)
const editingTask = ref(null)

const projectForm = ref({
  name: '',
  description: '',
})

const taskForm = ref({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  projectId: null,
})

async function loadData() {
  loading.value = true
  error.value = ''

  try {
    const [projectResult, taskResult] = await Promise.all([
      getProjects(),
      getTasks({
        status: statusFilter.value,
        search: search.value,
      }),
    ])

    projects.value = projectResult.data
    tasks.value = taskResult.data
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function resetProject() {
  editingProject.value = null

  projectForm.value = {
    name: '',
    description: '',
  }
}

function resetTask() {
  editingTask.value = null

  taskForm.value = {
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    projectId: null,
  }
}

async function saveProject() {
  error.value = ''
  message.value = ''

  try {
    if (editingProject.value) {
      await updateProject(
        editingProject.value,
        projectForm.value
      )

      message.value = 'Проєкт оновлено'
    } else {
      await createProject(projectForm.value)

      message.value = 'Проєкт створено'
    }

    resetProject()
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

function editProject(project) {
  editingProject.value = project.id

  projectForm.value = {
    name: project.name,
    description: project.description,
  }
}

async function removeProject(id) {
  if (!window.confirm('Видалити проєкт?')) return

  error.value = ''
  message.value = ''

  try {
    await deleteProject(id)

    if (editingProject.value === id) {
      resetProject()
    }

    if (taskForm.value.projectId === id) {
      taskForm.value.projectId = null
    }

    message.value = 'Проєкт видалено'
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

async function saveTask() {
  error.value = ''
  message.value = ''

  try {
    if (editingTask.value) {
      await updateTask(
        editingTask.value,
        taskForm.value
      )

      message.value = 'Завдання оновлено'
    } else {
      await createTask(taskForm.value)

      message.value = 'Завдання створено'
    }

    resetTask()
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

function editTask(task) {
  editingTask.value = task.id

  taskForm.value = {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    projectId: task.projectId,
  }
}

async function removeTask(id) {
  if (!window.confirm('Видалити завдання?')) return

  error.value = ''
  message.value = ''

  try {
    await deleteTask(id)

    if (editingTask.value === id) {
      resetTask()
    }

    message.value = 'Завдання видалено'
    await loadData()
  } catch (err) {
    error.value = err.message
  }
}

function resetFilters() {
  search.value = ''
  statusFilter.value = ''
  loadData()
}

function projectName(id) {
  return projects.value.find(
    project => project.id === id
  )?.name || 'Без проєкту'
}

function statusName(status) {
  const names = {
    todo: 'Заплановано',
    in_progress: 'У процесі',
    done: 'Виконано',
  }

  return names[status] || status
}

function priorityName(priority) {
  const names = {
    low: 'Низький',
    medium: 'Середній',
    high: 'Високий',
  }

  return names[priority] || priority
}

onMounted(loadData)
</script>

<style scoped>
.d1-container {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

section {
  margin: 20px 0;
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 12px;
}

input,
textarea,
select {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  margin: 8px 0 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: var(--f7-page-bg-color, #fff);
  color: var(--f7-text-color, #222);
}

textarea {
  min-height: 70px;
}

button {
  padding: 10px 14px;
  margin: 4px;
  border: none;
  border-radius: 6px;
  background: #7952b3;
  color: white;
  cursor: pointer;
}

.record {
  padding: 12px;
  margin-top: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.error-message {
  color: #d32f2f;
}

.success-message {
  color: #2e7d32;
}
</style>