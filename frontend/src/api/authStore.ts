type Listener = (token: string | null) => void

const STORAGE_KEY = 'parfumerie.jwt'

let listener: Listener | null = null

function readFromStorage(): string | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value && value.length > 0 ? value : null
  } catch {
    return null
  }
}

function writeToStorage(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(STORAGE_KEY, token)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // ignore
  }
}

export const authStore = {
  get(): string | null {
    return readFromStorage()
  },

  save(token: string) {
    writeToStorage(token)
    listener?.(token)
  },

  clear() {
    writeToStorage(null)
    listener?.(null)
  },

  setListener(next: Listener) {
    listener = next
    listener(this.get())
  },

  clearListener() {
    listener = null
  },
}
