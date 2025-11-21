import * as React from 'react'
import { styled } from '@mui/material/styles'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell, { tableCellClasses } from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.white,
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
    borderBottom: `1px solid ${theme.palette.divider}`
  }
}))

export default function CustomizedTables({ columns, rows, errorMessage, onRowClick }) {
  return (
    <TableContainer component={Paper} sx={{ maxHeight: '100%', borderRadius: '0px' }}>
      <Table sx={{ minWidth: 700 }} aria-label="customized table" stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <StyledTableCell key={String(column.id)} align={column.align} style={{ minWidth: column.minWidth }}>
                {column.label}
              </StyledTableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows && rows.length > 0 ? (
            rows.map((row, rowIndex) => (
              <TableRow
                role="checkbox"
                tabIndex={-1}
                key={rowIndex}
                hover
                onClick={() => onRowClick && onRowClick(row)}
                sx={{ cursor: 'pointer' }}
              >
                {columns.map((column) => {
                  const value = row[column.id]
                  return (
                    <TableCell key={String(column.id)} align={column.align}>
                      {column.customRender ? column.customRender(value, row) : value}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <Box sx={{ py: 3, textAlign: 'center' }}>
                  <Typography variant="body1">{errorMessage ? errorMessage : 'No data available'}</Typography>
                </Box>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
