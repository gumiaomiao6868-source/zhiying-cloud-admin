import { SYSTEM_OPERATOR } from '../constants/permission.js'
import { getUserInfo } from './auth.js'
import { createOperationLog, readRbacState, saveRbacState } from './rbacStorage.js'

export function getCurrentOperator() {
  const user = getUserInfo()
  if (!user) {
    return {
      id: SYSTEM_OPERATOR.id,
      name: SYSTEM_OPERATOR.name,
      account: ''
    }
  }

  return {
    id: typeof user.id === 'string' && user.id ? user.id : SYSTEM_OPERATOR.id,
    name: user.name || user.username || SYSTEM_OPERATOR.name,
    account: user.username || ''
  }
}

export function recordOperationLog(payload = {}) {
  try {
    const operator = payload.operator || getCurrentOperator()
    const state = readRbacState()
    state.logs.unshift(
      createOperationLog({
        ...payload,
        operatorId: operator.id,
        operatorName: operator.name,
        operatorAccount: operator.account
      })
    )
    return saveRbacState(state).success
  } catch {
    return false
  }
}
