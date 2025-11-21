import { backendRequest } from 'services/request'

export function getSchedules(params) {
  return backendRequest({
    url: '/aetos-x-data-processing/schedules',
    method: 'get',
    params
  })
}

export function createSchedule(data) {
  return backendRequest({
    url: '/aetos-x-data-processing/schedules',
    method: 'post',
    data
  })
}

export function suspendSchedule(data) {
  return backendRequest({
    url: `/aetos-x-data-processing/schedules/suspend`,
    method: 'put',
    data
  })
}

export function resumeSchedule(data) {
  return backendRequest({
    url: `/aetos-x-data-processing/schedules/resume`,
    method: 'put',
    data
  })
}

export function deleteSchedule(name) {
  return backendRequest({
    url: `/aetos-x-data-processing/schedules/${name}`,
    method: 'delete'
  })
}
