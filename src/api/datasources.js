import { backendRequest } from 'services/request'

export function getDatasources(data = { skip: 0, limit: 100 }) {
  return backendRequest({
    url: '/datasources/',
    method: 'GET',
    params: {
      skip: data.skip,
      limit: data.limit
    }
  })
}

export function createDatasource(data) {
  return backendRequest({
    url: '/datasources/',
    method: 'POST',
    data
  })
}

export function updateDatasource(data) {
  return backendRequest({
    url: `/datasources/${data.id}`,
    method: 'PUT',
    data
  })
}

export function deleteDatasource(data) {
  return backendRequest({
    url: `/datasources/${data.id}`,
    method: 'DELETE'
  })
}