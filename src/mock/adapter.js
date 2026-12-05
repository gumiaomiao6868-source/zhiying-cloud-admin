import handleMock from './index'

/**
 * 本地 Mock 适配器：拦截 axios 请求并返回模拟数据。
 * 后续接入真实后端时，将 VITE_USE_MOCK 设为 false，axios 会恢复默认 XHR 适配器。
 */
export default async function mockAdapter(config) {
  const data = await handleMock(config)
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config
  }
}
