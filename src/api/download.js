import { backendRequest } from 'services/request'

export function requestDownloadTask(data) {
  return backendRequest({
    url: '/order',
    method: 'post',
    data
  })
}

export function requestDownloadItem(data) {
  return backendRequest({
    url: '/export',
    method: 'post',
    data
  })
}