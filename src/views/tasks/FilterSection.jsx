// FilterSection.jsx
import React from 'react'
import { Box, FormControl, InputLabel, Select, MenuItem, FilledInput, Chip } from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
import { STATUS_OPTIONS, LIMIT_OPTIONS } from './constants'
import PropTypes from 'prop-types'

const FilterSection = ({ limit, setLimit, status, setStatus, startedAt, setStartedAt, finishedAt, setFinishedAt }) => {
  const handleChangeLimit = (event) => setLimit(event.target.value)
  const handleChangeStatus = (event) => {
    const { value } = event.target
    setStatus(typeof value === 'string' ? value.split(',') : value)
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <FormControl sx={{ width: 100 }} variant="filled">
        <InputLabel>Limit</InputLabel>
        <Select value={limit} label="Limit" onChange={handleChangeLimit} variant="filled">
          {LIMIT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl sx={{ width: 400 }} variant="filled">
        <InputLabel>Status</InputLabel>
        <Select
          multiple
          value={status}
          onChange={handleChangeStatus}
          input={<FilledInput id="select-multiple-chip" label="Status" />}
          renderValue={(selected) => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map((value) => (
                <Chip key={value} label={value} size="small" />
              ))}
            </Box>
          )}
        >
          {STATUS_OPTIONS.map((status) => (
            <MenuItem key={status} value={status}>
              {status}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <DatePicker
        label="Start Date"
        value={startedAt}
        onChange={setStartedAt}
        slotProps={{ textField: { variant: 'filled' } }}
        views={['year', 'month', 'day']}
      />
      <DatePicker
        label="End Date"
        value={finishedAt}
        onChange={setFinishedAt}
        slotProps={{ textField: { variant: 'filled' } }}
        views={['year', 'month', 'day']}
      />
    </Box>
  )
}

FilterSection.propTypes = {
  limit: PropTypes.number,
  setLimit: PropTypes.func,
  status: PropTypes.array,
  setStatus: PropTypes.func,
  startedAt: PropTypes.instanceOf(Date),
  setStartedAt: PropTypes.func,
  finishedAt: PropTypes.instanceOf(Date),
  setFinishedAt: PropTypes.func,
  fetchTasks: PropTypes.func
}

export default FilterSection
