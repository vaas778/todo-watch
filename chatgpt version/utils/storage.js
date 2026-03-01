const TASK_PATH = '/tasks.json'

function ensureFileExists() {
  try {
    hmFS.readFile(TASK_PATH, { encoding: 'utf8' })
  } catch (e) {
    try {
      hmFS.writeFile(TASK_PATH, JSON.stringify([]), { encoding: 'utf8' })
    } catch (writeErr) {
      console.log('ensureFileExists error', writeErr)
    }
  }
}

function safeParse(jsonStr) {
  try {
    return JSON.parse(jsonStr)
  } catch (e) {
    return []
  }
}

export function getTasks() {
  ensureFileExists()

  try {
    const content = hmFS.readFile(TASK_PATH, { encoding: 'utf8' })
    const tasks = safeParse(content || '[]')
    return Array.isArray(tasks) ? tasks : []
  } catch (e) {
    console.log('getTasks error', e)
    return []
  }
}

export function saveTasks(tasks) {
  try {
    hmFS.writeFile(TASK_PATH, JSON.stringify(tasks || []), { encoding: 'utf8' })
    return true
  } catch (e) {
    console.log('saveTasks error', e)
    return false
  }
}

export function addTask(task) {
  const tasks = getTasks()
  tasks.push(task)
  return saveTasks(tasks)
}

export function updateTask(updatedTask) {
  const tasks = getTasks()
  const next = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
  return saveTasks(next)
}
