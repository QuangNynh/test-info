import { backendRequest } from 'services/request'

export function getCategories(params) {
  return backendRequest({
    url: '/categories/',
    method: 'get',
    params
  })
}
export function getCategory(id) {
  return backendRequest({
    url: `/categories/${id}`,
    method: 'get'
  })
}
export function createCategory(data) {
  return backendRequest({
    url: '/categories/',
    method: 'post',
    data
  })
}
export function updateCategory(id, data) {
  return backendRequest({
    url: `/categories/${id}`,
    method: 'put',
    data
  })
}
export function deleteCategory(id) {
  return backendRequest({
    url: `/categories/${id}`,
    method: 'delete'
  })
}
export function addCollectionToCategory(id, data) {
  return backendRequest({
    url: `/categories/${id}/collections`,
    method: 'post',
    data
  })
}
