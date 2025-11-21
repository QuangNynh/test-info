// hooks/useTasksData.js
import React from 'react'
import { useLoading } from 'hooks/useLoading'
import { getTasks } from 'api/graphs'
import { formatDateTime } from 'utils/datetime'
import { ITEMS_PER_PAGE } from '../constants'

export const useTasksData = () => {
  const [limit, setLimit] = React.useState(50)
  const [status, setStatus] = React.useState([])
  const [tasks, setTasks] = React.useState([])
  const [page, setPage] = React.useState(1)
  const [startedAt, setStartedAt] = React.useState()
  const [finishedAt, setFinishedAt] = React.useState()
  const { startLoading, stopLoading } = useLoading()

  const viewData = React.useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE
    const end = start + ITEMS_PER_PAGE
    return tasks.slice(start, end)
  }, [page, tasks])

  const pageLength = React.useMemo(() => {
    return Math.ceil(tasks.length / ITEMS_PER_PAGE)
  }, [tasks])

  const fetchTasks = async (loadingAnimation = false) => {
    try {
      if (loadingAnimation) startLoading('fetchingTasks')
      const res = await getTasks({
        limit: limit === -1 ? null : limit,
        status: status.length > 0 ? status.toString() : null,
        start_date: startedAt,
        end_date: finishedAt
      })
      const data = res.map((task) => ({
        id: task.id,
        name: task.name,
        startedAt: task.status.startedAt ? formatDateTime(task.status.startedAt) : '',
        finishedAt: task.status.finishedAt ? formatDateTime(task.status.finishedAt) : '',
        progress: task.status.progress,
        percentage: task.status.percentage,
        status: task.status.message?.startsWith('Stopped with strategy') ? 'Canceled' : task.status.phase,
        disabledResubmit: false,
        disabledCancel: false
      }))
      setTasks(data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      if (loadingAnimation) stopLoading('fetchingTasks')
    }
  }

  React.useEffect(() => {
    fetchTasks(true)

    const interval = setInterval(() => {
      fetchTasks()
    }, 5000)

    return () => clearInterval(interval)
  }, [limit, status, startedAt, finishedAt])

  React.useEffect(() => {
    setPage(1)
  }, [limit, status, startedAt, finishedAt])

  return {
    viewData,
    pageLength,
    page,
    setPage,
    limit,
    setLimit,
    status,
    setStatus,
    startedAt,
    setStartedAt,
    finishedAt,
    setFinishedAt,
    fetchTasks
  }
}
