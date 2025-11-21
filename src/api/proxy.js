import { backendRequest } from 'services/request'

export function proxy(params) {
  return backendRequest({
    url: '/proxy',
    method: 'get',
    params
  })
}
