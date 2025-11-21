import { backendRequest } from 'services/request'

export function getGroups(params = {}) {
  return backendRequest({
    url: '/groups/',
    method: 'get',
    params
  })
}

export function deleteGroup(id) {
  return backendRequest({
    url: `/groups/${id}`,
    method: 'delete'
  })
}

export function createGroup(data) {
  return backendRequest({
    url: '/groups/',
    method: 'post',
    data
  })
}

export function updateGroup(id, data) {
  return backendRequest({
    url: `/groups/${id}`,
    method: 'put',
    data
  })
}

export function getGroup(id) {
  return backendRequest({
    url: `/groups/${id}`,
    method: 'get'
  })
}

export function addCollectionToGroup(groupId, data) {
  return backendRequest({
    url: `/groups/${groupId}/collections`,
    method: 'post',
    data
  })
}
