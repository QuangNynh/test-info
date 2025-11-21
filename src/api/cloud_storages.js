import { backendRequest } from 'services/request'

export function getProviders() {
  return backendRequest({
    url: '/cloud-storages/providers',
    method: 'GET'
  })
}

export function getStorages(params) {
  return backendRequest({
    url: '/cloud-storages',
    method: 'GET',
    params
  })
}

export function getStorage(id) {
  return backendRequest({
    url: `/cloud-storages/${id}`,
    method: 'GET'
  })
}

export function createStorage(data) {
  return backendRequest({
    url: '/cloud-storages',
    method: 'POST',
    data
  })
}

export function updateStorage(id, data) {
  return backendRequest({
    url: `/cloud-storages/${id}`,
    method: 'PUT',
    data
  })
}

export function deleteStorage(id) {
  return backendRequest({
    url: `/cloud-storages/${id}`,
    method: 'DELETE'
  })
}

export function exploreStorage(config) {
  return backendRequest({
    url: `/explorer-storage`,
    method: 'POST',
    data: config
  })
}

export function deleteObjects(data) {
  return backendRequest({
    url: `/explorer-storage`,
    method: 'DELETE',
    data
  })
}

export function downloadObjects(data) {
  return backendRequest({
    url: `/download-objects`,
    method: 'POST',
    data
  })
}

export function getStorageCredentials(id) {
  return backendRequest({
    url: `/cloud-storages/${id}/credentials`,
    method: 'GET'
  })
}

export function updateStorageCredentials(id, data) {
  return backendRequest({
    url: `/cloud-storages/${id}/credentials`,
    method: 'PUT',
    data
  })
}

export function fetchStorageSize(id) {
  return backendRequest({
    url: `/cloud-storages/${id}/volume`,
    method: 'GET'
  })
}
