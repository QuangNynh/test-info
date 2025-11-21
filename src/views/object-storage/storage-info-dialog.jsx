import * as React from 'react'
import Dialog from '@mui/material/Dialog'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CloseIcon from '@mui/icons-material/Close'
import Slide from '@mui/material/Slide'
import { forwardRef, useImperativeHandle } from 'react'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, CircularProgress } from '@mui/material'
import { fetchStorageSize } from 'api/cloud_storages'
import { IconCloud, IconLink, IconTag, IconDatabase } from '@tabler/icons-react'

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

const StorageInfoDialog = forwardRef((_, ref) => {
  const [open, setOpen] = React.useState(false)
  const [storage, setStorage] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [storageSize, setStorageSize] = React.useState(null)
  const handleClickOpen = (storage) => {
    setOpen(true)
    setStorage(storage)
  }

  const handleClose = () => {
    setOpen(false)
  }

  useImperativeHandle(ref, () => ({
    open: handleClickOpen
  }))

  const fetchStorageSizeInfo = async (storage) => {
    try {
      setLoading(true)
      const res = await fetchStorageSize(storage.id)
      setStorageSize(res.total_size)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    if (storage && open) {
      setLoading(true)
      fetchStorageSizeInfo(storage)
    }
  }, [storage, open])

  return (
    <React.Fragment>
      <Dialog
        maxWidth="md"
        fullWidth
        open={open}
        onClose={handleClose}
        slots={{
          transition: Transition
        }}
      >
        <AppBar sx={{ position: 'relative' }}>
          <Toolbar>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
              Storage Information
            </Typography>
            <IconButton edge="end" color="inherit" onClick={handleClose} aria-label="close">
              <CloseIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3 }}>
          <TableContainer component={Paper} elevation={1}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <strong>Property</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Value</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconCloud sx={{ color: 'text.secondary' }} />
                      Bucket
                    </Box>
                  </TableCell>
                  <TableCell>{storage?.bucket}</TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconTag sx={{ color: 'text.secondary' }} />
                      Tags
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {storage?.tags?.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconCloud sx={{ color: 'text.secondary' }} />
                      Storage Size
                    </Box>
                  </TableCell>
                  <TableCell>{loading ? <CircularProgress size={20} /> : storageSize}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Dialog>
    </React.Fragment>
  )
})

export default StorageInfoDialog
