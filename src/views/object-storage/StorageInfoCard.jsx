import React from 'react'
import PropTypes from 'prop-types'
import {
  Card,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from '@mui/material'
import { IconDotsVertical, IconDatabase } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'
import { deleteStorage } from 'api/cloud_storages'
import { useNotification } from 'hooks/useNotification'
import { useLoading } from 'hooks/useLoading'
import { useTheme } from '@mui/material/styles'
export default function ActionAreaCard({ storage, fetchStorages, openStorageInfoDialog }) {
  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const navigate = useNavigate()
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()
  const theme = useTheme()
  const [deleteDialogVisible, setDeleteDialogVisible] = React.useState(false)
  const handleMoreClick = (event) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleEdit = (event) => {
    event.stopPropagation()
    navigate(`/storage/${storage.id}`)
  }

  const handleClickStorage = () => {
    navigate(`/storage/${storage.id}/explore`)
  }

  const handleDelete = async () => {
    try {
      startLoading('deleteStorage')
      await deleteStorage(storage.id)
      notify({ type: 'success', message: 'Storage deleted successfully' })
      fetchStorages()
    } catch (error) {
      notify({ type: 'error', message: 'Failed to delete storage' })
    } finally {
      stopLoading('deleteStorage')
      setDeleteDialogVisible(false)
    }
  }

  return (
    <Card
      sx={{
        minWidth: 256,
        width: '100%',
        height: '100%',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        '&:hover': { boxShadow: `0 0 10px 0 ${theme.palette.primary.main}` }
      }}
    >
      <Box onClick={handleClickStorage} sx={{ display: 'flex', alignItems: 'center', gap: 2, height: '100%' }}>
        <IconDatabase size="30" />
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flexGrow: 1 }}>
          <Typography gutterBottom variant="h5" component="div" noWrap marginBottom={0}>
            {storage.name || 'Untitled'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 128, mt: 0.5 }}>
            <Stack direction="row" spacing={0.5}>
              {storage.tags.slice(0, 2).map((tag) => (
                <Chip key={tag} label={tag} size="small" />
              ))}
              {storage.tags.length > 2 && <Chip label={`+${storage.tags.length - 2}`} size="small" variant="outlined" />}
            </Stack>
          </Box>
        </Box>
        <IconButton onClick={handleMoreClick}>
          <IconDotsVertical size="18" />
        </IconButton>
      </Box>
      <Menu
        id="storage-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={(event) => event.stopPropagation()}
        MenuListProps={{
          'aria-labelledby': 'more-button'
        }}
      >
        <MenuItem onClick={() => openStorageInfoDialog(storage)}>Info</MenuItem>
        <MenuItem onClick={handleEdit}>Edit</MenuItem>
        <MenuItem onClick={() => setDeleteDialogVisible(true)}>Delete</MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogVisible}
        onClose={() => setDeleteDialogVisible(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Delete Storage</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete
            <Typography component="span">{` ${storage.name}?`}</Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogVisible(false)} variant="outlined">
            Cancel
          </Button>
          <Button onClick={() => handleDelete()} autoFocus variant="contained">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

ActionAreaCard.propTypes = {
  storage: PropTypes.shape({
    thumbnail: PropTypes.string,
    name: PropTypes.string,
    updated_at: PropTypes.string,
    description: PropTypes.string,
    id: PropTypes.string
  }).isRequired,
  fetchStorages: PropTypes.func.isRequired
}
