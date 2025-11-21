import config from 'config'
import { backendRequest, stacRequest } from 'services/request'

export function createCollectionGroup(data) {
  return backendRequest({
    url: '/admin/collectionGroups',
    method: 'post',
    data
  })
}
export function updateCollectionGroup(data, id) {
  return backendRequest({
    url: `/admin/collectionGroups/${id}`,
    method: 'put',
    data
  })
}
export function getCollectionGroups() {
  return backendRequest({
    url: '/groups',
    method: 'get'
  })
}
export function deleteCollectionGroup(id) {
  return backendRequest({
    url: `/admin/collectionGroups/${id}`,
    method: 'delete'
  })
}
