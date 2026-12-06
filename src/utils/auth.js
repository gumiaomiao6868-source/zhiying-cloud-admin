import { findUserById } from '../mock/modules/user.js'
import { readRbacState } from './rbacStorage.js'
import { isSuperAdminUser, validateSessionUser } from './rbacSession.js'

const TOKEN_KEY = 'zhiying_token'
const USER_KEY = 'zhiying_user'
const REMEMBER_KEY = 'zhiying_remember_username'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getUserInfo() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setUserInfo(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function removeUserInfo() {
  localStorage.removeItem(USER_KEY)
}

export function getRememberedUsername() {
  return localStorage.getItem(REMEMBER_KEY) || ''
}

export function setRememberedUsername(username) {
  if (username) {
    localStorage.setItem(REMEMBER_KEY, username)
  } else {
    localStorage.removeItem(REMEMBER_KEY)
  }
}

export function clearAuth() {
  removeToken()
  removeUserInfo()
}

export function setAuthSession(token, user) {
  setToken(token)
  setUserInfo(user)
}

export function getValidSessionUser() {
  const token = getToken()
  if (!token) {
    removeUserInfo()
    return null
  }

  const storedUser = getUserInfo()
  if (!storedUser) {
    clearAuth()
    return null
  }

  let user = storedUser
  if (!isSuperAdminUser(storedUser)) {
    const record = findUserById(storedUser.id)
    if (!record || record.status !== 'enabled') {
      clearAuth()
      return null
    }
    user = {
      ...storedUser,
      name: record.name,
      username: record.account
    }
  }

  const result = validateSessionUser(user, readRbacState())
  if (!result.valid) {
    clearAuth()
    return null
  }

  if (JSON.stringify(result.user) !== JSON.stringify(storedUser)) {
    setUserInfo(result.user)
  }
  return result.user
}

export function restoreSession() {
  return getValidSessionUser()
}
