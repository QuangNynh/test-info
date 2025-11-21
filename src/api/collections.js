import config from 'config'
import { backendRequest } from 'services/request'

// export function getCollections() {
//   return stacRequest({
//     url: '/collections',
//     method: 'get'
//   })
// }

export function getStacCollections() {
  return backendRequest({
    url: '/collections',
    method: 'get'
  })
}

export function getCollections(params = {}) {
  return backendRequest({
    url: '/admin/collections',
    method: 'get',
    params
  })
}

export function createCollection(data) {
  return backendRequest({
    url: '/admin/collections',
    method: 'post',
    data
  })
}

export function updateCollection(id, data) {
  return backendRequest({
    url: '/admin/collections/' + id,
    method: 'patch',
    data
  })
}

export function goToCollectionPage(collectionId) {
  window.open(`${config.stacBackendurl}/collections/${collectionId}`, '_blank')
}

export function deleteCollection(collectionId) {
  return backendRequest({
    url: `/admin/collections/${collectionId}`,
    method: 'delete'
  })
}

export function getCollectionInfo(collectionId) {
  return backendRequest({
    url: `/admin/collections/${collectionId}`,
    method: 'get'
  })
}

export function getTemplates() {
  return backendRequest({
    url: '/admin/templates',
    method: 'get'
  })
}
