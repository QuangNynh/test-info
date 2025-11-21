import React, { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import Table from 'components/Table'
import { useNotification } from 'hooks/useNotification'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import { deleteCollection, goToCollectionPage, getStacCollections } from 'api/collections'
import { IconCode, IconPlus, IconSearch, IconTrash, IconEdit } from '@tabler/icons-react'
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
  Autocomplete,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogContentText,
  DialogActions
} from '@mui/material'
import PropTypes from 'prop-types'
import { useLoading } from 'hooks/useLoading'

const CollectionsPage = () => {
  const navigate = useNavigate()
  const notify = useNotification()
  const [collections, setCollections] = useState([])
  const { startLoading, stopLoading } = useLoading()
  const [curCollection, setCurCollection] = useState('')
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [visible, setVisible] = useState([])
  async function fetchCollections() {
    try {
      startLoading('fetchCollections')
      const res = await getStacCollections()

      const data = res.collections.map((collection) => {
        return {
          id: collection.id,
          title: collection.title
        }
      })

      setCollections(data)
      setVisible(data)
    } catch (error) {
      console.log(error)
      notify({ type: 'error', message: 'Failed to fetch collections' })
    } finally {
      stopLoading('fetchCollections')
    }
  }

  const filterCollections = async (search) => {
    const filtered = collections.filter((collection) => {
      return collection.title.toLowerCase().includes(search.toLowerCase()) || collection.id.toLowerCase().includes(search.toLowerCase())
    })

    setVisible(filtered)
  }

  const handleCreateCollection = () => navigate('/collections/create', { state: { collections } })

  const handleDelete = async (collection) => {
    setCurCollection(collection)
    setDeleteDialog(true)
  }

  const handleClose = () => {
    setDeleteDialog(false)
  }

  useEffect(() => {
    fetchCollections()
  }, [])

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column' }}>
      <SearchAndCreateSection onCreateClick={handleCreateCollection} fetchCollections={filterCollections} />
      <CollectionsTable collections={visible} confirmDelete={handleDelete} />
      <DeleteConfirmDialog collection={curCollection} open={deleteDialog} handleClose={handleClose} fetchCollections={fetchCollections} />
    </BreadcrumbsLayout>
  )
}

const SearchAndCreateSection = ({ onCreateClick, fetchCollections }) => {
  const [search, setSearch] = useState('')
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
      <Box sx={{ width: '50%' }}>
        <TextField
          label="Search Collection"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch />
              </InputAdornment>
            )
          }}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            fetchCollections(event.target.value)
          }}
          variant="filled"
          fullWidth
        />
      </Box>
      <Box sx={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'end' }}>
        <Button variant="contained" startIcon={<IconPlus size={18} />} onClick={onCreateClick}>
          Create
        </Button>
      </Box>
    </Box>
  )
}

SearchAndCreateSection.propTypes = {
  onCreateClick: PropTypes.func.isRequired,
  fetchCollections: PropTypes.func.isRequired
}

const CollectionsTable = ({ collections, confirmDelete }) => {
  const navigate = useNavigate()

  function onRowClick(collection) {
    navigate(`/items?collection=${collection.id}`)
  }

  return (
    <Box flexGrow={1} my={2} height={'70vh'}>
      <Table columns={tableColumns(confirmDelete)} rows={collections} onRowClick={onRowClick} />
    </Box>
  )
}

CollectionsTable.propTypes = {
  collections: PropTypes.array.isRequired,
  confirmDelete: PropTypes.func.isRequired
}

const tableColumns = (confirmDelete) => [
  {
    id: 'id',
    label: 'ID',
    align: 'left',
    customRender: (value) => (
      <Typography variant="body" sx={{ whiteSpace: 'nowrap' }}>
        {value}
      </Typography>
    )
  },
  {
    id: 'title',
    label: 'Title',
    align: 'left',
    customRender: (value) => (
      <Typography variant="body" sx={{ whiteSpace: 'nowrap' }}>
        {value}
      </Typography>
    )
  },
  {
    id: 'actions',
    label: 'Actions',
    align: 'center',
    customRender: (_, row) => <ActionButtons value={row.id} confirmDelete={confirmDelete} />
  }
]

const CollectionName = ({ value }) => {
  return <Typography variant="subtitle1">{value}</Typography>
}

CollectionName.propTypes = {
  value: PropTypes.string.isRequired
}

const ActionButtons = ({ value, confirmDelete }) => {
  const navigate = useNavigate()

  const actions = [
    { tooltip: 'Edit', icon: <IconEdit size={18} />, onClick: goToCollectionEdit },
    { tooltip: 'View STAC Collection', icon: <IconCode size={18} />, onClick: goToStacPage },
    { tooltip: 'Delete', icon: <IconTrash size={18} />, onClick: handleClickDelete, color: 'error' }
  ]

  function goToCollectionEdit(event, value) {
    event.stopPropagation()
    navigate(`/collections/${value}`)
  }

  function goToStacPage(event, value) {
    event.stopPropagation()
    goToCollectionPage(value)
  }

  async function handleClickDelete(e, value) {
    e.stopPropagation()
    confirmDelete(value)
  }

  return (
    <Box sx={{ display: 'flex', flexWrap: 'nowrap', justifyContent: 'center' }}>
      {actions.map((action, index) => (
        <Tooltip title={action.tooltip} key={index}>
          <IconButton size="small" onClick={(event) => action.onClick(event, value)} color={action.color}>
            {action.icon}
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  )
}

ActionButtons.propTypes = {
  value: PropTypes.string.isRequired,
  confirmDelete: PropTypes.func.isRequired
}

const DeleteConfirmDialog = ({ collection, open, handleClose, fetchCollections }) => {
  const notify = useNotification()
  const [confirmText, setConfirmText] = useState('')

  async function deleteCurCollection() {
    try {
      await deleteCollection(collection)
      notify({ type: 'success', message: 'Collection deleted successfully' })
      handleClose()
      await fetchCollections()
    } catch (error) {
      notify({ type: 'error', message: error.message || 'Failed to delete collection' })
    }
  }

  useEffect(() => {
    if (!open) {
      setConfirmText('')
    }
  }, [open])

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Delete Confirmation</DialogTitle>
      <DialogContent>
        <DialogContentText>Enter the following collection ID to confirm deletion:</DialogContentText>
        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
          {collection}
        </Typography>
        <TextField
          autoFocus
          margin="dense"
          label="Confirm Collection ID"
          fullWidth
          variant="standard"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={deleteCurCollection} disabled={confirmText.trim() !== collection.trim()} color="error" variant="contained">
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  )
}

DeleteConfirmDialog.propTypes = {
  collection: PropTypes.string.isRequired,
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  fetchCollections: PropTypes.func.isRequired
}

export default CollectionsPage
