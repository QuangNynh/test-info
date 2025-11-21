// TasksPage.jsx
import React from 'react'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import { Box } from '@mui/system'
import { Pagination } from '@mui/material'
import Table from 'components/Table'
import FilterSection from 'views/tasks/FilterSection'
import { useTasksData } from 'views/tasks/hooks/useTasksData'
import { columns } from 'views/tasks/TableColumns'

const TasksPage = () => {
  const {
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
  } = useTasksData()

  const handleChangePage = (event, value) => {
    setPage(value)
  }

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box height={56}>
        <FilterSection
          limit={limit}
          setLimit={setLimit}
          status={status}
          setStatus={setStatus}
          fetchTasks={fetchTasks}
          startedAt={startedAt}
          setStartedAt={setStartedAt}
          finishedAt={finishedAt}
          setFinishedAt={setFinishedAt}
        />
      </Box>
      <Box flexGrow={1} my={2} height={'50vh'}>
        <Table columns={columns} rows={viewData} />
      </Box>
      <Box display={'flex'} justifyContent={'center'}>
        <Pagination count={pageLength} page={page} onChange={handleChangePage} />
      </Box>
    </BreadcrumbsLayout>
  )
}

export default TasksPage
