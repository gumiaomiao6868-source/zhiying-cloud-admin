import { beforeEach } from 'vitest'

class MemoryStorage {
  constructor() {
    this.store = new Map()
  }

  get length() {
    return this.store.size
  }

  clear() {
    this.store.clear()
  }

  getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null
  }

  key(index) {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key) {
    this.store.delete(key)
  }

  setItem(key, value) {
    this.store.set(String(key), String(value))
  }
}

const storage = new MemoryStorage()

Object.defineProperty(globalThis, 'localStorage', {
  value: storage,
  configurable: true
})
Object.defineProperty(globalThis, 'window', {
  value: { localStorage: storage },
  configurable: true
})

beforeEach(() => {
  storage.clear()
})
