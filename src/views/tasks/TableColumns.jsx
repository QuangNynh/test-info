import React from 'react'
import { Chip, IconButton, Tooltip } from '@mui/material'
import { IconReload, IconCircleX, IconFileInfo } from '@tabler/icons-react'
import CircularWithValueLabel from 'components/CircularProgress'
import { getColorOfStatus } from './constants'
import { useLoading } from 'hooks/useLoading'
import { cancelTask, getTaskLogs, resubmitTask } from 'api/graphs'
import { useNotification } from 'hooks/useNotification'
import PropTypes from 'prop-types'
import { useConfirmDialog } from 'contexts/ConfirmDialogContext'

export const columns = [
  { id: 'name', label: 'Task Name' },
  { id: 'startedAt', label: 'Started At', align: 'center' },
  { id: 'finishedAt', label: 'Finished At', align: 'center' },
  { id: 'progress', label: 'Progress', align: 'center' },
  {
    id: 'percentage',
    label: 'Percentage',
    align: 'center',
    customRender: (value, row) => (
      <CircularWithValueLabel value={value} variant={row.status !== 'Running' ? 'determinate' : 'indeterminate'} />
    )
  },
  {
    id: 'status',
    label: 'Status',
    align: 'center',
    customRender: (value) => (
      <Chip
        label={value}
        size="small"
        sx={{ backgroundColor: getColorOfStatus(value), color: value === 'Pending' ? '#000000' : '#FFFFFF' }}
      />
    )
  },
  {
    id: 'actions',
    label: 'Actions',
    align: 'center',
    customRender: (value, row) => <ActionButtons task={row} />
  }
]

const isCancelVisible = (status) => status === 'Running' || status === 'Pending'

const ActionButtons = ({ task }) => {
  const { startLoading, stopLoading } = useLoading()
  const notify = useNotification()
  const { openDialog } = useConfirmDialog()

  const resubmit = async (task) => {
    try {
      const result = await openDialog({
        content: 'Are you sure you want to resubmit this task?',
        title: 'Resubmit Task Confirmation',
        confirmText: 'Confirm',
        cancelText: 'Cancel'
      })
      if (!result) return
      startLoading('ResubmitTask')
      task.disabledResubmit = true
      await resubmitTask(task.name)
      notify({ type: 'success', message: 'Resubmitted task successfully. Waiting a few seconds to reload tasks.' })
    } catch (error) {
      notify({ type: 'error', message: 'Failed to resubmit task' })
    } finally {
      stopLoading('ResubmitTask')
      task.disabledResubmit = false
    }
  }

  const cancel = async (task) => {
    try {
      const result = await openDialog({
        content: 'Are you sure you want to cancel this task?',
        title: 'Cancel Task Confirmation',
        confirmText: 'Confirm',
        cancelText: 'Cancel'
      })
      if (!result) return
      startLoading('cancelTask')
      task.disabledCancel = true
      await cancelTask(task.name)
      notify({ type: 'success', message: 'Task canceled successfully. Waiting a few seconds to reload tasks.' })
    } catch (error) {
      notify({ type: 'error', message: 'Failed to cancel task' })
    } finally {
      stopLoading('cancelTask')
      task.disabledCancel = false
    }
  }

  const log = async (task) => {
    try {
      startLoading('getLogs')

      // Fetch the task logs (assumed to be plain text)
      const logText = await getTaskLogs(task.name)

      // Create a Blob object representing the data as a text file
      const blob = new Blob([logText], { type: 'text/plain;charset=utf-8' })

      // Create a URL for the Blob object
      const url = URL.createObjectURL(blob)

      // Create a link element to trigger the download
      const link = document.createElement('a')
      link.href = url
      link.download = `${task.name}_logs.log`

      // Trigger the download
      link.click()

      // Clean up by revoking the URL object
      URL.revokeObjectURL(url)
    } catch (error) {
      console.log(error.message)
      notify({ type: 'error', message: error.message })
    } finally {
      stopLoading('getLogs')
    }
  }

  return (
    <React.Fragment>
      <Tooltip title="Resubmit">
        <IconButton aria-label="resubmit" onClick={() => resubmit(task)} disabled={task.disabledResubmit}>
          <IconReload size={18} />
        </IconButton>
      </Tooltip>

      <Tooltip title="Cancel">
        <IconButton
          aria-label="cancel"
          color="error"
          disabled={!isCancelVisible(task.status) || task.disabledCancel}
          onClick={() => cancel(task)}
        >
          <IconCircleX size={18} />
        </IconButton>
      </Tooltip>

      <Tooltip title="View Logs">
        <IconButton aria-label="view-logs" onClick={() => log(task)}>
          <IconFileInfo size={18} />
        </IconButton>
      </Tooltip>
    </React.Fragment>
  )
}

ActionButtons.propTypes = {
  task: PropTypes.object.isRequired
}
