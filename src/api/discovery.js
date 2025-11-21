import { backendRequest } from 'services/request'

export function fetchDiscoverableCollections() {
  return backendRequest({
    url: '/discovery/collections',
    method: 'get'
  })
}

export function discovery(data) {
  return backendRequest({
    url: '/discovery/',
    method: 'post',
    data
  })
}
