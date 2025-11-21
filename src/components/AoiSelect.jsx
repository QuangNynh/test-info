import React, { useCallback, useEffect, useState } from 'react'

import PropTypes from 'prop-types'

import { getAois } from 'api/aoi.js'
import { useLoading } from 'hooks/useLoading'
import { useNotification } from 'hooks/useNotification'
import { IconFolder, IconPlus, IconTopologyRing3 } from '@tabler/icons-react'
import { Box, Breadcrumbs, Dialog, DialogContent, DialogTitle, IconButton, TextField, Typography } from '@mui/material'
// Custom hooks
const useAoiNavigation = () => {
  const [stackFolders, setStackFolders] = useState([])
  const [currentAois, setCurrentAois] = useState([])
  const { startLoading, stopLoading } = useLoading()
  const notify = useNotification()

  const fetchAois = useCallback(
    async (folderId = null) => {
      try {
        startLoading('fetchAois')
        const response = await getAois({ parent_id: folderId })

        const folders = response.filter((aoi) => aoi.is_group)
        const nonFolders = response.filter((aoi) => !aoi.is_group)

        folders.sort((a, b) => a.name.localeCompare(b.name))
        nonFolders.sort((a, b) => a.name.localeCompare(b.name))

        setCurrentAois([...folders, ...nonFolders])
      } catch (error) {
        notify({
          type: 'error',
          message: `Failed to fetch AOIs: ${error.message || 'Unknown error'}`
        })
      } finally {
        stopLoading('fetchAois')
      }
    },
    [startLoading, stopLoading, notify]
  )

  const navigateHome = useCallback(() => {
    setStackFolders([])
    fetchAois()
  }, [fetchAois])

  const navigateToFolder = useCallback(
    (folder) => {
      setStackFolders((prev) => [...prev, folder])
      fetchAois(folder.id)
    },
    [fetchAois]
  )

  const navigateToBreadcrumb = useCallback(
    (folder) => {
      if (folder && stackFolders[stackFolders.length - 1]?.id !== folder.id) {
        const folderIndex = stackFolders.findIndex((f) => f.id === folder.id)
        setStackFolders(stackFolders.slice(0, folderIndex + 1))
        fetchAois(folder.id)
      }
    },
    [stackFolders, fetchAois]
  )

  return {
    stackFolders,
    currentAois,
    navigateHome,
    navigateToFolder,
    navigateToBreadcrumb,
    fetchAois
  }
}

// Sub-components
const NavigationBreadcrumbs = React.memo(({ stackFolders, onHomeClick, onFolderClick }) => (
  <Box sx={{ width: '100%', overflowX: 'auto', my: 1 }}>
    <Breadcrumbs
      aria-label="breadcrumb"
      sx={{
        whiteSpace: 'nowrap',
        '& .MuiBreadcrumbs-ol': {
          flexWrap: 'nowrap'
        }
      }}
    >
      <Typography
        color="primary"
        sx={{
          ':hover': { cursor: 'pointer', textDecoration: 'underline' },
          display: 'flex',
          alignItems: 'center',
          fontWeight: 'bold'
        }}
        onClick={onHomeClick}
      >
        Home
      </Typography>
      {stackFolders.map((folder) => (
        <Typography
          color="inherit"
          key={folder.id}
          onClick={() => onFolderClick(folder)}
          sx={{ ':hover': { cursor: 'pointer', textDecoration: 'underline' } }}
        >
          {folder.name}
        </Typography>
      ))}
    </Breadcrumbs>
  </Box>
))

NavigationBreadcrumbs.propTypes = {
  stackFolders: PropTypes.array.isRequired,
  onHomeClick: PropTypes.func.isRequired,
  onFolderClick: PropTypes.func.isRequired
}

const AoiListItem = React.memo(({ aoi, onClick }) => (
  <Box
    sx={{
      height: '60px',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      ':hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' },
      cursor: 'pointer'
    }}
    onClick={() => onClick(aoi)}
  >
    <Box sx={{ px: 1.5, height: '100%', display: 'flex', alignItems: 'center' }}>
      {aoi.is_group ? <IconFolder size="18" /> : <IconTopologyRing3 size={18} />}
    </Box>
    <Box
      sx={{
        flexGrow: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        pr: 1.5
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          fontWeight: '600'
        }}
      >
        {aoi.name}
      </Typography>
    </Box>
  </Box>
))

AoiListItem.propTypes = {
  aoi: PropTypes.object.isRequired,
  onClick: PropTypes.func.isRequired
}

// Main component
const AoiSelect = ({ param }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedAoi, setSelectedAoi] = useState(null)
  const { stackFolders, currentAois, navigateHome, navigateToFolder, navigateToBreadcrumb, fetchAois } = useAoiNavigation()

  const handleAoiClick = useCallback(
    (aoi) => {
      if (aoi.is_group) {
        navigateToFolder(aoi)
      } else {
        setSelectedAoi(aoi)
        param['look_up'] = aoi.id
        setIsDialogOpen(false)
      }
    },
    [navigateToFolder, param]
  )

  useEffect(() => {
    fetchAois()
  }, [])

  return (
    <>
      <TextField
        label={param.name}
        fullWidth
        variant="filled"
        size="small"
        value={selectedAoi?.name || ''}
        InputProps={{
          endAdornment: (
            <IconButton edge="end" onClick={() => setIsDialogOpen(true)}>
              <IconPlus size={18} />
            </IconButton>
          )
        }}
      />

      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>AOI Selection</DialogTitle>
        <DialogContent>
          <NavigationBreadcrumbs stackFolders={stackFolders} onHomeClick={navigateHome} onFolderClick={navigateToBreadcrumb} />
          <Box sx={{ width: '100%', height: '300px', overflowY: 'auto' }}>
            {currentAois.map((aoi) => (
              <AoiListItem key={aoi.id} aoi={aoi} onClick={handleAoiClick} />
            ))}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  )
}
AoiSelect.propTypes = {
  param: PropTypes.object.isRequired
}

export default AoiSelect
