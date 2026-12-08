const API_BASE_URL =
  import.meta.env.VITE_TASKFLOW_API_URL || 'http://127.0.0.1:8787'

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.message || data?.error || 'Помилка API'
    )

    error.status = response.status
    error.details = data

    throw error
  }

  return data
}

export function getHealth() {
  return apiRequest('/api/health')
}

export function getProjects() {
  return apiRequest('/api/projects')
}

export function getProject(id) {
  return apiRequest(`/api/projects/${encodeURIComponent(id)}`)
}

export function createProject(project) {
  return apiRequest('/api/projects', {
    method: 'POST',
    body: JSON.stringify(project),
  })
}

export function updateProject(id, project) {
  return apiRequest(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(project),
  })
}

export function deleteProject(id) {
  return apiRequest(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function getTasks({ status = '', search = '' } = {}) {
  const params = new URLSearchParams()

  if (status) params.set('status', status)
  if (search) params.set('q', search)

  const query = params.toString()

  return apiRequest(`/api/tasks${query ? `?${query}` : ''}`)
}

export function getTask(id) {
  return apiRequest(`/api/tasks/${encodeURIComponent(id)}`)
}

export function createTask(task) {
  return apiRequest('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  })
}

export function updateTask(id, task) {
  return apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(task),
  })
}

export function deleteTask(id) {
  return apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function validateTask(task) {
  return apiRequest('/api/tasks/validate', {
    method: 'POST',
    body: JSON.stringify(task),
  })
}