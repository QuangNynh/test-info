import { Box, Button, MenuItem, Select, Typography } from '@mui/material'

import React from 'react'

export default function Pagination({ totalItems, setLimit, next, prev, items }) {
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)

  const totalPages = Math.ceil(totalItems / rowsPerPage)

  const handleChangePage = (newPage) => {
    if (newPage < 0 || newPage >= totalPages) return

    if (newPage < page) prev()
    if (newPage > page) next()

    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    const newLimit = parseInt(event.target.value, 10)
    setRowsPerPage(newLimit)
    setLimit(newLimit)
    setPage(0)
  }

  return (
    <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" mt={2}>
      {/* Rows per page selector */}
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2">Rows per page:</Typography>
        <Select size="small" value={rowsPerPage} onChange={handleChangeRowsPerPage}>
          {[5, 10, 25, 50, 100].map((num) => (
            <MenuItem key={num} value={num}>
              {num}
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Box display="flex" alignItems="center" gap={1}></Box>

      {/* Pagination controls */}
      <Box display="flex" alignItems="center" gap={2}>
        <Button size="small" variant="outlined" onClick={() => prev()} disabled={!items.prevToken}>
          Previous
        </Button>

        {/* <Typography variant="body2">
          Page {page + 1} of {totalPages}
        </Typography> */}

        <Button size="small" variant="outlined" onClick={() => next()} disabled={!items.nextToken}>
          Next
        </Button>
      </Box>
    </Box>
  )
}
