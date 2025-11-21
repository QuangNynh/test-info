import { backendRequest } from 'services/request'

export function getDatasource(id) {
  return backendRequest({
    url: `/datasources/${id}`,
    method: 'get'
  })
}

export function getDatasourceMetadata(id) {
  return backendRequest({
    url: `/discovery/datasources/${id}/metadata`,
    method: 'get'
  })
}
