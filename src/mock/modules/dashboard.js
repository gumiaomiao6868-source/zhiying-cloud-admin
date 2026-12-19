import { buildDashboardOverview } from '../dashboardAggregation'
import { listOrderRecords } from './order'
import { listProductRecords } from './product'
import { listUserRecords } from './user'

export function getDashboardOverviewData() {
  return buildDashboardOverview({
    users: listUserRecords(),
    products: listProductRecords(),
    orders: listOrderRecords()
  })
}

export function handleDashboardMock({ method, url }) {
  if (method === 'get' && url === '/dashboard/overview') {
    return getDashboardOverviewData()
  }
  return undefined
}
