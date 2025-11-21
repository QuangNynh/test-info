import { backendRequest } from 'services/request'

export function getAois(params) {
  return backendRequest({
    url: '/aois',
    method: 'GET',
    params
  })
}

export function getAoi({ id }) {
  return backendRequest({
    url: `/aois/${id}`,
    method: 'GET'
  })
}

export function createAoi(data) {
  return backendRequest({
    url: '/aois',
    method: 'POST',
    data
  })
}
export function uploadAoi(formData, currentFolder) {
  return backendRequest({
    url: '/aois/upload',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function updateAoi({ id, ...data }) {
  return backendRequest({
    url: `/aois/${id}`,
    method: 'PUT',
    data
  })
}

export function deleteAoi({ id }) {
  return backendRequest({
    url: `/aois/${id}`,
    method: 'DELETE'
  })
}
