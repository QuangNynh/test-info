import * as React from 'react'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'

export default function BasicDatePicker({ label }) {
  return <DatePicker label={label} views={['year', 'month', 'day']} />
}
