import React, { useState, useEffect, useRef } from 'react'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  TextField,
  InputAdornment,
  Button,
  Autocomplete,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  IconButton,
  Grid
} from '@mui/material'
import { IconPlus, IconSearch, IconLayout2, IconTable, IconEdit, IconTrash } from '@tabler/icons-react'
import StorageInfoCard from './StorageInfoCard'
import { useLoading } from 'hooks/useLoading'
import { getStorages } from 'api/cloud_storages'
import { useNotification } from 'hooks/useNotification'
import { DataGrid } from '@mui/x-data-grid'
import { useConfirmDialog } from 'contexts/ConfirmDialogContext'
import { deleteStorage } from 'api/cloud_storages'
import StorageInfoDialog from './storage-info-dialog'

const ObjectStorage = () => {
  const { startLoading, stopLoading } = useLoading()
  const navigate = useNavigate()
  const notify = useNotification()
  const [storages, setStorages] = useState([])
  const [search, setSearch] = useState('')
  const [tags, setTags] = useState([])
  const [displayType, setDisplayType] = useState('grid')
  const storageInfoDialogRef = useRef(null)
  const handleCreateStorage = () => {
    navigate('/storage/create')
  }

  const fetchStorages = async () => {
    try {
      startLoading('fetchStorages')
      const response = await getStorages({ search, tags: tags.join(',') })
      const storages = response
        .map((storage) => {
          if (!storage.tags?.includes('system')) {
            return {
              ...storage,
              id: storage.id.toString(),
              thumbnail: getThumbnail(storage.provider_type),
              provider_type: storage.provider_type.split('_').join(' ')
            }
          }
          return null
        })
        .filter(Boolean)

      setStorages(storages)
    } catch (error) {
      console.error(error)
      notify({ type: 'error', message: 'Failed to fetch storages' })
    } finally {
      stopLoading('fetchStorages')
    }
  }

  const handleChangeDisplayType = (event, newDisplayType) => {
    if (newDisplayType !== null) {
      setDisplayType(newDisplayType)
    }
  }

  const openStorageInfoDialog = (storage) => {
    storageInfoDialogRef.current.open(storage)
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStorages(search)
    }, 300) // 300ms delay

    return () => clearTimeout(delayDebounceFn)
  }, [search, tags])
  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          label="Search Storage"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size="16" />
              </InputAdornment>
            )
          }}
          variant="filled"
          sx={{ width: '50%' }}
        />
        <Autocomplete
          sx={{ minWidth: '250px' }}
          multiple
          freeSolo
          options={[]}
          value={tags}
          onChange={(_, newValue) => setTags(newValue)}
          renderTags={(value) => value.map((val, index) => <Chip size="small" key={index} label={val} sx={{ mr: 1 }} />)}
          renderInput={(params) => (
            <TextField {...params} variant="filled" label="Tags" placeholder="List of tags describing the Storage" />
          )}
        />
        <div style={{ flex: 1 }}></div>
        <ToggleButtonGroup value={displayType} exclusive onChange={handleChangeDisplayType} aria-label="text alignment">
          <ToggleButton value="grid" aria-label="grid">
            <IconLayout2 size="16" />
          </ToggleButton>
          <ToggleButton value="list" aria-label="list">
            <IconTable size="16" />
          </ToggleButton>
        </ToggleButtonGroup>
        <Button variant="contained" startIcon={<IconPlus size="16" />} onClick={handleCreateStorage}>
          Create
        </Button>
      </Box>

      {displayType === 'grid' && (
        <Grid container spacing={2}>
          {storages.map((storage, idx) => (
            <Grid item key={idx} xs={12} sm={6} md={4} lg={3}>
              <StorageInfoCard storage={storage} fetchStorages={fetchStorages} openStorageInfoDialog={openStorageInfoDialog} />
            </Grid>
          ))}
        </Grid>
      )}

      {displayType === 'list' && (
        <Paper
          sx={{ mt: 3, flexGrow: 1, overflowY: 'auto', height: '50vh', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around' }}
        >
          <DataGrid
            rows={storages}
            columns={columns(navigate, fetchStorages)}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[10, 20, 50]}
            sx={{ border: 0 }}
          />
        </Paper>
      )}

      <StorageInfoDialog ref={storageInfoDialogRef} />
    </BreadcrumbsLayout>
  )
}

export default ObjectStorage

import aws from 'assets/images/aws.png'
const getThumbnail = (provider) => {
  switch (provider) {
    case 'AWS_S3_BUCKET':
      return aws
    case 'GOOGLE_CLOUD_STORAGE':
      return 'https://download.logo.wine/logo/Google_Storage/Google_Storage-Logo.wine.png'
    default:
      return aws
  }
}

const columns = (navigate, fetchStorages) => [
  {
    field: 'name',
    headerName: 'Name',
    minWidth: 200,
    renderCell: (params) => (
      <Box
        component="div"
        sx={{
          cursor: 'pointer',
          '&:hover': {
            textDecoration: 'underline'
          }
        }}
        onClick={() => {
          navigate(`/storage/${params.row.id}/explore`)
        }}
      >
        {params.value}
      </Box>
    )
  },
  { field: 'description', headerName: 'Description', flex: 1 },
  { field: 'provider_type', headerName: 'Provider', width: 200 },
  {
    field: 'tags',
    headerName: 'Tags',
    width: 200,
    renderCell: (params) => {
      return params.value.map((tag) => <Chip size="small" key={tag} label={tag} sx={{ mr: 1 }} />)
    }
  },
  {
    field: 'actions',
    headerName: 'Actions',
    width: 200,
    renderCell: (params) => {
      const { openDialog } = useConfirmDialog()
      const notify = useNotification()

      return (
        <>
          <IconButton onClick={() => navigate(`/storage/${params.row.id}`)}>
            <IconEdit size="16" />
          </IconButton>
          <IconButton
            onClick={async () => {
              const result = await openDialog({
                content: 'Are you sure to delete this storage?',
                title: 'Delete Collection Confirmation',
                confirmText: 'Delete',
                cancelText: 'Cancel'
              })
              if (!result) return
              await deleteStorage(params.row.id)
              notify({ type: 'success', message: 'Storage deleted successfully' })
              await fetchStorages()
            }}
          >
            <IconTrash size="16" color="red" />
          </IconButton>
        </>
      )
    }
  }
]

const paginationModel = { page: 0, pageSize: 10 }
