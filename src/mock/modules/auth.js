import { LOG_ACTIONS, LOG_MODULES, LOG_RESULTS } from '../../constants/permission.js'
import { recordOperationLog, getCurrentOperator } from '../../utils/operationLog.js'
import {
  authenticateAccount,
  BUILT_IN_ADMIN_PROFILE
} from '../../utils/rbacSession.js'
import { readRbacState } from '../../utils/rbacStorage.js'
import { findUserByAccount } from './user'

function fail(config, message, status = 401) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function getLoginAttemptOperator(username) {
  const account = String(username || '').trim()
  if (account.toLowerCase() === BUILT_IN_ADMIN_PROFILE.username) {
    return {
      id: BUILT_IN_ADMIN_PROFILE.id,
      name: BUILT_IN_ADMIN_PROFILE.name,
      account
    }
  }

  const user = account ? findUserByAccount(account.toLowerCase()) : null
  return {
    id: user?.id || 'anonymous',
    name: user?.name || account || '未知用户',
    account
  }
}

export function handleAuthMock({ method, url, body, config }) {
  if (method === 'post' && url === '/auth/logout') {
    const operator = getCurrentOperator()
    recordOperationLog({
      module: LOG_MODULES.AUTH,
      action: LOG_ACTIONS.AUTH_LOGOUT,
      operator,
      description: `账号「${operator.account || operator.name}」退出登录`
    })
    return { success: true }
  }

  if (method !== 'post' || url !== '/auth/login') return undefined

  const result = authenticateAccount({
    username: body.username,
    password: body.password,
    state: readRbacState(),
    findUser: findUserByAccount
  })

  if (!result.ok) {
    const operator = getLoginAttemptOperator(body.username)
    recordOperationLog({
      module: LOG_MODULES.AUTH,
      action: LOG_ACTIONS.AUTH_LOGIN_FAILED,
      operator,
      result: LOG_RESULTS.FAILED,
      description: `账号「${operator.account || '未知账号'}」登录失败：${result.message}`,
      targetType: 'user',
      targetId: operator.id,
      targetName: operator.name
    })
    fail(config, result.message, result.status)
  }

  recordOperationLog({
    module: LOG_MODULES.AUTH,
    action: LOG_ACTIONS.AUTH_LOGIN,
    operator: {
      id: result.user.id,
      name: result.user.name,
      account: result.user.username
    },
    description: `账号「${result.user.username}」登录成功`,
    targetType: 'user',
    targetId: result.user.id,
    targetName: result.user.name
  })

  return {
    token: `mock-token-${result.user.id}-${Date.now()}`,
    user: result.user
  }
}
