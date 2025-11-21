import { useLoading } from 'hooks/useLoading'
import { useState } from 'react'
import { Autocomplete, Box, Button, TextField, Menu, MenuItem, InputAdornment } from '@mui/material'
import { IconTrash, IconDownload, IconTableDown, IconSearch } from '@tabler/icons-react'
import { useNotification } from 'hooks/useNotification'
import ConfirmDialog from 'components/ConfirmDialog'
import { ingest } from 'api/graphs'

const SearchBar = ({ selectedItems, collection, setCollection, collections, search, setSearch, multiDownload, setDeleteDialogVisible }) => {
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)
  const openMenu = Boolean(anchorEl)
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()
  const [loading, setLoading] = useState(false)

  const handleClickOpen = () => {
    if (!collection) {
      notify({ type: 'error', message: 'Collection is required' })
      return
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleConfirm = async () => {
    try {
      startLoading('ingest')
      setLoading(true)
      await ingest({ collection_id: collection })
      notify({ type: 'success', message: 'Task ingested successfully' })
    } catch (err) {
      notify({ type: 'error', message: 'Failed to ingest task' })
    } finally {
      handleClose()
      stopLoading('ingest')
      setLoading(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Autocomplete
        value={collections.find((col) => col.id === collection) || null}
        disablePortal
        options={collections}
        getOptionLabel={(option) => option.title || ''}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        renderInput={(params) => <TextField {...params} label="Collection" variant="filled" />}
        onChange={(_, value) => setCollection(value ? value.id : null)}
        sx={{ width: '40%' }}
      />
      <TextField
        label="Search Items"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <IconSearch size={16} />
            </InputAdornment>
          )
        }}
        sx={{ width: '30%' }}
        onChange={(event) => setSearch(event.target.value)}
        value={search}
        variant="filled"
      />
      <Box sx={{ flexGrow: 1, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          disabled={selectedItems.length === 0}
          variant="outlined"
          startIcon={<IconTrash size={18} />}
          color="error"
          onClick={() => setDeleteDialogVisible(true)}
        >
          Delete
        </Button>
        <Button
          disabled={selectedItems.length === 0}
          variant="outlined"
          startIcon={<IconDownload size={18} />}
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          Download
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={openMenu}
          onClose={() => setAnchorEl(null)}
          slotProps={{
            list: {
              'aria-labelledby': 'basic-button'
            }
          }}
        >
          <MenuItem onClick={() => multiDownload(selectedItems, 'raw')}>Raw</MenuItem>
          <MenuItem onClick={() => multiDownload(selectedItems, 'jp2')}>JP2</MenuItem>
        </Menu>

        {collection && (
          <Button variant="contained" startIcon={<IconTableDown size={18} />} onClick={handleClickOpen}>
            Ingest
          </Button>
        )}
        <ConfirmDialog
          open={open}
          title={'Ingest Data'}
          content={'Are you sure you want to ingest data into the collection?'}
          handleConfirm={handleConfirm}
          handleClose={handleClose}
          loading={loading}
        />
      </Box>
    </Box>
  )
}

export default SearchBar
