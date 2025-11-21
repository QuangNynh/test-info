/* eslint-disable react/prop-types */
import React from 'react'
import Draggable from 'react-draggable'
import {
  Paper,
  Typography,
  Box,
  Toolbar,
  IconButton,
  TextField,
  InputAdornment,
  Breadcrumbs,
  Tooltip,
  Menu,
  MenuItem,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Divider,
  Button,
  Card,
  CardContent,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Checkbox,
  FormControlLabel
} from '@mui/material'
import { useTheme, styled, alpha } from '@mui/material/styles'
import {
  IconChevronDown,
  IconChevronUp,
  IconSearch,
  IconFolderPlus,
  IconPolygon,
  IconUpload,
  IconFolder,
  IconDotsVertical,
  IconPencilMinus,
  IconTrash,
  IconRectangle,
  IconDeviceFloppy,
  IconTopologyRing3,
  IconBrush,
  IconExchange,
  IconPlus
} from '@tabler/icons-react'
import CloseIcon from '@mui/icons-material/Close'

import { createAoi, deleteAoi, getAois, updateAoi, uploadAoi } from 'api/aoi'
import { useNotification } from 'hooks/useNotification'
import { useAOIContext } from 'contexts/AOIContext'
import useDebounce from 'hooks/useDebounce'
import { useLoading } from 'hooks/useLoading'
import { MapModule } from 'modules/MapModule'
import { v4 as uuidv4 } from 'uuid'
import { IconLayersDifference } from '@tabler/icons-react'
import { simplify } from '@turf/simplify'
import { featureCollection } from '@turf/helpers'
import { convex } from '@turf/convex'
import { IconArrowBarRight } from '@tabler/icons-react'
import { IconDownload } from '@tabler/icons-react'
import ConfirmDialog from 'components/ConfirmDialog'
import { IconBrandFeedly } from '@tabler/icons-react'

const AOIManagement = ({ toggleControlVisibility }) => {
  const [minimize, setMinimize] = React.useState(false)
  const [aois, setAois] = React.useState([])
  const [search, setSearch] = React.useState('')
  const notify = useNotification()
  const { shouldRefetch, resetRefetch, currentAOI, triggerRefetch } = useAOIContext()
  const { startLoading, stopLoading } = useLoading()
  const [currentFolder, setCurrentFolder] = React.useState(null)
  const [stackFolders, setStackFolders] = React.useState([])
  const [selectedAoi, setSelectedAoi] = React.useState(null)
  const [moveAoiDialog, setMoveAoiDialog] = React.useState(false)
  const [simplifyDialog, setSimplifyDialog] = React.useState(false)
  const [deleteDialog, setDeleteDialog] = React.useState(false)
  const [convexHullDialog, setConvexHullDialog] = React.useState(false)
  const nodeRef = React.useRef(null)
  const theme = useTheme()

  const handleFetchAois = React.useCallback(async () => {
    try {
      startLoading('fetchAois')
      const res = await getAois({ search: search.toLowerCase(), parent_id: currentFolder })

      const folders = res.filter((aoi) => aoi.is_group)
      const nonFolders = res.filter((aoi) => !aoi.is_group)

      folders.sort((a, b) => a.name.localeCompare(b.name))
      nonFolders.sort((a, b) => a.name.localeCompare(b.name))

      const sortedAois = [...folders, ...nonFolders]

      setAois(sortedAois)
    } catch (error) {
      notify({ type: 'error', message: `Failed to fetch AOIs: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('fetchAois')
    }
  }, [search, currentFolder, notify, startLoading, stopLoading])

  useDebounce(handleFetchAois, [search, currentFolder], 300)

  const handleSaveAoi = async (name) => {
    try {
      startLoading('saveAoi')
      const res = await createAoi({ name, geometry: MapModule.getFeatures(), is_group: false, parent_id: currentFolder })
      notify({ type: 'success', message: 'Saved AOI successfully' })
      triggerRefetch(res.id)
      MapModule.clearDrawings()
      MapModule.viewGeoJson(res.geojson)
    } catch (error) {
      notify({ type: 'error', message: `Failed to save AOI: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('saveAoi')
    }
  }

  const handleClickAoi = (aoi) => {
    const handleNavigation = () => {
      setCurrentFolder(aoi.id)
      const stack = [...stackFolders, aoi]
      setStackFolders(stack)
    }

    if (!aoi.is_group) {
      MapModule.viewGeoJson(aoi.geometry)
    } else {
      handleNavigation()
    }
  }

  const [updatingAoi, setUpdatingAoi] = React.useState(null)
  const handleMoveAoi = (aoi) => {
    setUpdatingAoi(aoi)
    setMoveAoiDialog(true)
  }

  const handleSimplifyAoi = (aoi) => {
    setUpdatingAoi(aoi)
    setSimplifyDialog(true)
  }

  const handleDeleteAoi = async (aoi) => {
    setUpdatingAoi(aoi)
    setDeleteDialog(true)
  }

  const confirmDelete = async () => {
    try {
      startLoading('deleteAoi')
      await deleteAoi({ id: updatingAoi.id })
      notify({ type: 'success', message: 'Deleted successfully' })
      await handleFetchAois()
      if (updatingAoi.id === currentAOI?.id) {
        MapModule.clearCurrentAOI()
      }
    } catch (error) {
      notify({ type: 'error', message: `Failed to delete AOI: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('deleteAoi')
      setDeleteDialog(false)
    }
  }
  const handleDownloadAoi = (aoi) => {
    const blob = new Blob([JSON.stringify(aoi.geometry)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${aoi.name}.geojson`
    a.click()
    URL.revokeObjectURL(url)
  }
  const handleConvexHullAoi = async (aoi) => {
    setUpdatingAoi(aoi)
    setConvexHullDialog(true)
  }
  React.useEffect(() => {
    if (shouldRefetch) {
      handleFetchAois()
      resetRefetch()
      setSelectedAoi(currentAOI)
    }
  }, [shouldRefetch, resetRefetch, handleFetchAois, currentAOI])

  return (
    <Draggable bounds="parent" handle="strong" nodeRef={nodeRef}>
      <Paper
        ref={nodeRef}
        elevation={3}
        sx={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          width: '300px',
          zIndex: 1000,
          backgroundColor: theme.palette.secondary.main
        }}
      >
        <AOIHeader minimize={minimize} setMinimize={setMinimize} />

        {!minimize && (
          <Box sx={{ p: 2, height: 'fit-content' }}>
            <AOISearchBar search={search} setSearch={setSearch} />
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Box sx={{ flexGrow: 1 }}>
                <Tooltip title="Region Boundaries">
                  <IconButton onClick={() => toggleControlVisibility()}>
                    <IconLayersDifference size={18} />
                  </IconButton>
                </Tooltip>
                <DrawMenu handleSaveAoi={handleSaveAoi} />
              </Box>
              <UploadDialog onUploadSuccess={handleFetchAois} currentFolder={currentFolder} />
              <CreateFolderDialog onCreateSuccess={handleFetchAois} currentFolder={currentFolder} />
            </Box>
            <AOIBreadcrumbs stackFolders={stackFolders} setCurrentFolder={setCurrentFolder} setStackFolders={setStackFolders} />
            <AOIList
              aois={aois}
              handleClickAoi={handleClickAoi}
              handleFetchAois={handleFetchAois}
              currentAoi={selectedAoi}
              setCurrentAoi={setSelectedAoi}
              handleMoveAoi={handleMoveAoi}
              handleSimplifyAoi={handleSimplifyAoi}
              handleDeleteAoi={handleDeleteAoi}
              handleDownloadAoi={handleDownloadAoi}
              handleConvexHullAoi={handleConvexHullAoi}
            />
            {moveAoiDialog && <MoveAoiDialog open={moveAoiDialog} handleClose={() => setMoveAoiDialog(false)} aoi={updatingAoi} />}
            {simplifyDialog && <SimplifyDialog open={simplifyDialog} handleClose={() => setSimplifyDialog(false)} aoi={updatingAoi} />}
            {deleteDialog && (
              <ConfirmDialog
                open={deleteDialog}
                title="Delete AOI"
                content="Are you sure you want to delete this AOI?"
                handleConfirm={confirmDelete}
                handleClose={() => setDeleteDialog(false)}
              />
            )}
            {convexHullDialog && (
              <ConvexHullDialog open={convexHullDialog} handleClose={() => setConvexHullDialog(false)} aoi={updatingAoi} />
            )}
          </Box>
        )}
      </Paper>
    </Draggable>
  )
}

export default AOIManagement

const ConvexHullDialog = (params) => {
  const { open, handleClose, aoi } = params
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()
  const [replace, setReplace] = React.useState(false)
  const [aoiName, setAoiName] = React.useState('')
  const { triggerRefetch } = useAOIContext()

  const reset = () => {
    setReplace(true)
    setAoiName('')
  }

  const convexHullAoi = async () => {
    startLoading('convexHullAoi')
    try {
      const result = featureCollection([convex(aoi.geometry)])

      if (replace) {
        await updateAoi({ id: aoi.id, geometry: result })
        triggerRefetch(aoi.id)
      } else {
        const res = await createAoi({ name: aoiName, geometry: result, is_group: false, parent_id: aoi.parent_id })
        triggerRefetch(res.id)
      }

      notify({ type: 'success', message: 'Convex Hull created successfully' })
      handleClose()
      reset()
      MapModule.viewGeoJson(result)
    } catch (error) {
      notify({ type: 'error', message: `Failed to create Convex Hull: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('convexHullAoi')
    }
  }

  return (
    <Dialog maxWidth="sm" fullWidth open={open} onClose={handleClose}>
      <DialogTitle>Convex Hull AOI</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Allows replace the existing AOI or create a new one">
            <FormControlLabel
              control={<Checkbox checked={replace} onChange={(event) => setReplace(event.target.checked)} />}
              label="Replace AOI"
            />
          </Tooltip>
        </Box>

        <TextField
          autoFocus
          label="AOI Name"
          variant="outlined"
          disabled={replace}
          fullWidth
          sx={{ my: 1 }}
          value={aoiName}
          onChange={(event) => setAoiName(event.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button
          variant="outlined"
          onClick={() => {
            reset()
            handleClose()
          }}
        >
          Cancel
        </Button>
        <Button variant="contained" onClick={convexHullAoi}>
          Convex Hull
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const SimplifyDialog = (params) => {
  const { open, handleClose, aoi } = params
  const defaultOptions = {
    tolerance: 0.001,
    highQuality: true,
    mutate: true
  }
  const [options, setOptions] = React.useState(defaultOptions)
  const [replace, setReplace] = React.useState(true)
  const [aoiName, setAoiName] = React.useState('')
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()
  const { triggerRefetch } = useAOIContext()

  const reset = () => {
    setOptions(defaultOptions)
    setReplace(true)
    setAoiName('')
  }

  const simplifyAoi = async () => {
    startLoading('simplifyAoi')
    try {
      // const buffered = buffer(aoi.geometry, 0.01, { units: 'degrees' })
      // const unbuffered = buffer(buffered, -0.01, { units: 'degrees' })
      // const convexHull = featureCollection([convex(aoi.geometry)])
      const result = simplify(aoi.geometry, options)

      if (replace) {
        await updateAoi({ id: aoi.id, geometry: result })
      } else {
        const res = await createAoi({ name: aoiName, geometry: result, is_group: false, parent_id: aoi.parent_id })

        triggerRefetch(res.id)
      }

      notify({ type: 'success', message: 'Simplified successfully' })
      handleClose()
      reset()
      MapModule.viewGeoJson(result)
    } catch (error) {
      console.log(error.message)
      notify({ type: 'error', message: `Failed to simplify AOI: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('simplifyAoi')
    }
  }

  return (
    <Dialog maxWidth="sm" fullWidth open={open} onClose={handleClose}>
      <DialogTitle>Simplify AOI</DialogTitle>
      <DialogContent>
        <TextField
          label="Tolerance"
          variant="outlined"
          type="number"
          fullWidth
          sx={{ my: 1 }}
          value={options.tolerance}
          onChange={(event) => setOptions({ ...options, tolerance: event.target.value })}
          InputProps={{
            inputProps: {
              style: {
                MozAppearance: 'textfield'
              }
            },
            sx: {
              '& input[type=number]': {
                MozAppearance: 'textfield'
              },
              '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
                WebkitAppearance: 'none',
                margin: 0
              }
            }
          }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Tooltip title="Whether or not to spend more time to create a higher-quality simplification with a different algorithm">
            <FormControlLabel
              control={
                <Checkbox
                  checked={options.highQuality}
                  onChange={(event) => setOptions({ ...options, highQuality: event.target.checked })}
                />
              }
              label="High Quality"
            />
          </Tooltip>

          <Tooltip title="Allows GeoJSON input to be mutated (Significant performance increase if true)">
            <FormControlLabel
              control={<Checkbox checked={options.mutate} onChange={(event) => setOptions({ ...options, mutate: event.target.checked })} />}
              label="Mutate"
            />
          </Tooltip>

          <Tooltip title="Allows replace the existing AOI or create a new one">
            <FormControlLabel
              control={<Checkbox checked={replace} onChange={(event) => setReplace(event.target.checked)} />}
              label="Replace AOI"
            />
          </Tooltip>
        </Box>
        {!replace && (
          <TextField
            label="AOI Name"
            variant="outlined"
            fullWidth
            sx={{ my: 1 }}
            value={aoiName}
            onChange={(event) => setAoiName(event.target.value)}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button
          variant="outlined"
          onClick={() => {
            reset()
            handleClose()
          }}
        >
          Cancel
        </Button>
        <Button variant="contained" onClick={simplifyAoi}>
          Simplify
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const MoveAoiDialog = (params) => {
  const { open, handleClose, aoi } = params

  const [folders, setFolders] = React.useState([])
  const [currentFolder, setCurrentFolder] = React.useState(null)
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()
  const [stackFolders, setStackFolders] = React.useState([])
  const { triggerRefetch } = useAOIContext()
  const [search, setSearch] = React.useState('')

  const fetchFolders = React.useCallback(async () => {
    try {
      startLoading('fetchFolders')
      const res = await getAois({ is_group: true, parent_id: currentFolder, search: search })
      setFolders(res)
    } catch {
      notify({ type: 'error', message: 'Failed to fetch folders' })
    } finally {
      stopLoading('fetchFolders')
    }
  }, [currentFolder, search, notify, startLoading, stopLoading])

  useDebounce(fetchFolders, [currentFolder, search], 300)

  const handleClickFolder = (folder) => {
    setCurrentFolder(folder.id)
    setStackFolders([...stackFolders, folder])
  }

  const handleMove = async () => {
    try {
      startLoading('moveAoi')
      await updateAoi({ id: aoi.id, parent_id: currentFolder })
      notify({ type: 'success', message: 'Moved successfully' })
      close()
      triggerRefetch()
    } catch (error) {
      notify({ type: 'error', message: `Failed to move AOI: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('moveAoi')
    }
  }

  const reset = () => {
    setCurrentFolder(null)
    setStackFolders([])
  }

  const close = () => {
    reset()
    handleClose()
  }
  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>Move AOI</DialogTitle>
      <DialogContent sx={{ minHeight: 300 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, gap: 1 }}>
          <Box sx={{ flexGrow: 1, maxWidth: '300px' }}>
            <AOIBreadcrumbs stackFolders={stackFolders} setCurrentFolder={setCurrentFolder} setStackFolders={setStackFolders} />
          </Box>
          <TextField
            sx={{ width: '150px' }}
            label="Search"
            variant="outlined"
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <CreateFolderDialog
            onCreateSuccess={() => {
              fetchFolders()
              triggerRefetch()
            }}
            currentFolder={currentFolder}
            type={'button'}
          />
        </Box>
        <List component="nav" sx={{ maxHeight: '300px', overflowY: 'scroll' }}>
          {folders.map((folder, idx) => (
            <React.Fragment key={idx}>
              <ListItemButton onClick={() => handleClickFolder(folder)}>
                <ListItemIcon>
                  <IconFolder />
                </ListItemIcon>
                <ListItemText primary={folder.name} />
              </ListItemButton>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={close}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleMove}>
          Move
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const AOIHeader = ({ minimize, setMinimize }) => {
  const theme = useTheme()

  return (
    <strong>
      <Toolbar
        variant="dense"
        sx={{
          cursor: 'move',
          justifyContent: 'space-between',
          borderTopLeftRadius: '12px',
          borderTopRightRadius: '12px',
          borderBottom: `1px solid ${theme.palette.divider}`
        }}
      >
        <Typography variant="h5" color="inherit" component="div" sx={{ color: theme.palette.primary.light }}>
          AOI management
        </Typography>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ color: theme.palette.primary.light }}
          onClick={() => setMinimize(!minimize)}
        >
          {minimize ? <IconChevronDown size={16} /> : <IconChevronUp size={16} />}
        </IconButton>
      </Toolbar>
    </strong>
  )
}

const AOISearchBar = ({ search, setSearch }) => (
  <TextField
    sx={{ width: '100%', flexGrow: 1 }}
    label="Search AOI"
    variant="outlined"
    size="small"
    value={search}
    onChange={(event) => setSearch(event.target.value)}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <IconSearch size={16} />
        </InputAdornment>
      )
    }}
  />
)

const AOIBreadcrumbs = ({ stackFolders, setCurrentFolder, setStackFolders }) => {
  const handleClick = (folder) => {
    if (folder.id !== stackFolders[stackFolders.length - 1].id) {
      const indexOfFolder = stackFolders.findIndex((f) => f.id === folder.id)
      setStackFolders(stackFolders.slice(0, indexOfFolder + 1))
      setCurrentFolder(folder.id)
    }
  }

  const handleClickHome = () => {
    setStackFolders([])
    setCurrentFolder(null)
  }
  return (
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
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
          color="theme.palette.primary.light"
          href=""
          sx={{ ':hover': { cursor: 'pointer', textDecoration: 'underline' }, display: 'flex', alignItems: 'center', fontWeight: 'bold' }}
          onClick={handleClickHome}
        >
          Home
        </Typography>
        {stackFolders.map((folder) => (
          <Typography
            color="inherit"
            href=""
            key={folder.id}
            onClick={() => handleClick(folder)}
            sx={{ ':hover': { cursor: 'pointer', textDecoration: 'underline' } }}
          >
            {folder.name}
          </Typography>
        ))}
      </Breadcrumbs>
    </Box>
  )
}

const AOIList = ({
  aois,
  handleClickAoi,
  handleFetchAois,
  currentAoi,
  setCurrentAoi,
  handleMoveAoi,
  handleSimplifyAoi,
  handleDeleteAoi,
  handleDownloadAoi,
  handleConvexHullAoi
}) => {
  const [open, setOpen] = React.useState(false)
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()

  const handleClickOpen = () => setOpen(true)
  const handleClickClose = () => setOpen(false)

  const handleRenameAoi = (aoi) => {
    handleClickOpen()
    setCurrentAoi(aoi.id)
  }

  const handleRename = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    try {
      startLoading('renameAoi')
      await updateAoi({ id: currentAoi, name })
      notify({ type: 'success', message: 'Folder created successfully' })
      handleClickClose()
      await handleFetchAois()
    } catch (error) {
      notify({ type: 'error', message: `Failed to create folder: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('renameAoi')
    }
  }

  const handleClickToAoi = (aoi) => {
    setCurrentAoi(aoi.id)
    handleClickAoi(aoi)
  }

  return (
    <React.Fragment>
      <List sx={{ width: '100%', height: '250px', overflowY: 'auto' }} component="nav">
        <Divider />
        {aois.map((aoi, index) => (
          <React.Fragment key={index}>
            <ListItemButton onClick={() => handleClickToAoi(aoi)} selected={currentAoi === aoi.id}>
              <ListItemIcon>{aoi.is_group ? <IconFolder size="18" /> : <IconTopologyRing3 size={18} />}</ListItemIcon>
              <ListItemText
                primary={aoi.name}
                primaryTypographyProps={{
                  variant: 'subtitle2',
                  sx: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: '600' }
                }}
              />
              <ListItemSecondaryAction onClick={(e) => e.stopPropagation()}>
                <AOIItemMenu
                  aoi={aoi}
                  handleRenameAoi={handleRenameAoi}
                  handleDeleteAoi={handleDeleteAoi}
                  handleSimplifyAoi={handleSimplifyAoi}
                  handleMoveAoi={handleMoveAoi}
                  handleDownloadAoi={handleDownloadAoi}
                  handleConvexHullAoi={handleConvexHullAoi}
                />
              </ListItemSecondaryAction>
            </ListItemButton>
            <Divider />
          </React.Fragment>
        ))}
      </List>

      <Dialog open={open} onClose={handleClickClose}>
        <DialogTitle>Rename AOI</DialogTitle>
        <form onSubmit={handleRename}>
          <DialogContent sx={{ width: '500px' }}>
            <TextField
              autoFocus
              margin="dense"
              id="name"
              name="name"
              label="AOI/Folder name"
              fullWidth
              variant="standard"
              defaultValue={currentAoi?.name}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClickClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </React.Fragment>
  )
}

const DrawMenu = ({ handleSaveAoi }) => {
  const [anchorEl, setAnchorEl] = React.useState(null)
  const [dialog, setDialog] = React.useState(false)
  const [isDrawing, setIsDrawing] = React.useState(false)

  const handleClick = (event) => setAnchorEl(event.currentTarget)
  const handleClose = () => setAnchorEl(null)

  const handleDrawClick = (geometryType) => {
    setIsDrawing(true)
    MapModule.addDrawInteraction(geometryType)
    handleClose()
  }

  const handleSave = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    handleSaveAoi(name)
    setDialog(false)
    setIsDrawing(false)
  }

  return (
    <>
      <Tooltip title="Draw AOI">
        <IconButton onClick={handleClick}>
          <IconBrush size="18" />
        </IconButton>
      </Tooltip>
      {isDrawing && (
        <>
          <IconButton onClick={() => setDialog(true)}>
            <IconDeviceFloppy size="18" />
          </IconButton>
          <IconButton
            onClick={() => {
              setIsDrawing(false)
              MapModule.clearDrawings()
            }}
          >
            <IconTrash size="18" color="red" />
          </IconButton>
        </>
      )}
      <StyledMenu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem onClick={() => handleDrawClick('Polygon')} disableRipple>
          <IconPolygon size={18} style={{ marginRight: '10px' }} />
          Polygon
        </MenuItem>
        <MenuItem onClick={() => handleDrawClick('Rectangle')} disableRipple>
          <IconRectangle size={18} style={{ marginRight: '10px' }} />
          Rectangle
        </MenuItem>
      </StyledMenu>
      <Dialog open={dialog} onClose={() => setDialog(false)}>
        <DialogTitle>Create AOI</DialogTitle>
        <form onSubmit={handleSave}>
          <DialogContent sx={{ width: '500px' }}>
            <TextField autoFocus margin="dense" id="name" name="name" label="AOI name" fullWidth variant="standard" />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

const UploadDialog = ({ onUploadSuccess, currentFolder }) => {
  const [open, setOpen] = React.useState(false)
  const [files, setFiles] = React.useState([])
  const fileInputRef = React.useRef(null)
  const { startLoading, stopLoading } = useLoading()
  const unique = uuidv4()
  const notify = useNotification()
  const acceptFile = '.zip,.geojson,.kml,.kmz,.gml,.shp,.shx,.prj,.dbf'
  const theme = useTheme()

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setFiles([])
    stopLoading(unique)
  }

  const handleBoxClick = () => {
    fileInputRef.current.click()
  }

  const isValidFileType = (file) => {
    const fileName = file.name
    const allowedExtensions = acceptFile.split(',')
    const fileExtension = '.' + fileName.split('.').pop().toLowerCase()
    return allowedExtensions.includes(fileExtension)
  }

  const isValidFileSize = (file) => {
    const maxSize = 100 * 1024 * 1024 // 100MB
    return file.size <= maxSize
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const droppedFiles = e.dataTransfer.files
    handleFiles(droppedFiles)
  }

  const handleFileInput = (e) => {
    const selectedFiles = e.target.files
    handleFiles(selectedFiles)
  }

  const handleFiles = (fileList) => {
    const validFiles = []

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i]

      if (!isValidFileType(file)) {
        notify({ type: 'error', message: `Invalid file type: ${file.name}` })
        continue
      }

      if (!isValidFileSize(file)) {
        notify({ type: 'error', message: `File size exceeds the limit for ${file.name}` })
        continue
      }

      // Read file content
      const reader = new FileReader()
      reader.readAsText(file)

      validFiles.push(file)
    }

    setFiles((prevFiles) => [...prevFiles, ...validFiles])
  }

  const getFileType = (file) => {
    return file.name.split('.').pop().toLowerCase()
  }

  const handleUpload = async () => {
    try {
      if (!files) return
      startLoading(unique)

      let formData = new FormData()
      let type = ''

      files.forEach((file) => {
        type = getFileType(file)
        let file_type = file.name.split('.').pop().toLowerCase()
        formData.append(file_type, file)
      })

      let name = files[0].name.split('.').slice(0, -1).join('.')
      formData.append('type', type)
      formData.append('name', name)

      if (currentFolder) {
        formData.append('parent_id', currentFolder)
      }

      await uploadAoi(formData)
      onUploadSuccess()
      notify({ type: 'success', message: 'Uploaded successfully' })
    } catch (err) {
      notify({ type: 'error', message: 'Failed to upload file' })
    } finally {
      stopLoading(unique)
      handleClose()
    }
  }

  const removeFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index))
  }

  React.useEffect(() => {
    if (open) {
      const preventDefaults = (e) => {
        e.preventDefault()
        e.stopPropagation()
      }

      document.addEventListener('dragenter', preventDefaults, false)
      document.addEventListener('dragover', preventDefaults, false)
      document.addEventListener('dragleave', preventDefaults, false)
      document.addEventListener('drop', preventDefaults, false)

      return () => {
        document.removeEventListener('dragenter', preventDefaults, false)
        document.removeEventListener('dragover', preventDefaults, false)
        document.removeEventListener('dragleave', preventDefaults, false)
        document.removeEventListener('drop', preventDefaults, false)
      }
    }
  }, [open])

  return (
    <>
      <Tooltip title="Upload AOI">
        <IconButton onClick={handleClickOpen}>
          <IconUpload size={18} />
        </IconButton>
      </Tooltip>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Upload AOI</DialogTitle>
        <DialogContent
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleBoxClick}
          sx={{
            padding: 0,
            textAlign: 'center',
            border: `1px dashed ${theme.palette.divider}`,
            minHeight: 150,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            mx: 2,
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h5" color="textSecondary" sx={{ ml: 1 }}>
              Drag file here or <span style={{ textDecoration: 'underline', color: theme.palette.primary.main }}>Browse</span>
            </Typography>
          </Box>
        </DialogContent>

        <input type="file" hidden multiple accept={acceptFile} ref={fileInputRef} onChange={handleFileInput} />

        <Typography variant="caption" sx={{ mt: 1, mx: 2, textAlign: 'center' }}>
          Support file *.zip; *.geojson; *.kml; *.kmz; *.gml; (*.shp, *.shx, *.prj, *.dbf) | Max size: 100MB
        </Typography>

        {files.length > 0 && (
          <Box sx={{ mt: 2, mr: 1 }}>
            {files.map((file, index) => (
              <Card key={index} sx={{ display: 'flex', alignItems: 'center' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography>{file.name}</Typography>
                </CardContent>
                <IconButton onClick={() => removeFile(index)}>
                  <CloseIcon />
                </IconButton>
              </Card>
            ))}
          </Box>
        )}

        <DialogActions>
          <Button onClick={handleClose} variant="outlined">
            Cancel
          </Button>
          <Button onClick={handleUpload} variant="contained">
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

const CreateFolderDialog = ({ onCreateSuccess, currentFolder, type }) => {
  const [open, setOpen] = React.useState(false)
  const notify = useNotification()
  const { startLoading, stopLoading } = useLoading()

  const handleClickOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const handleCreate = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    try {
      startLoading('createFolders')
      await createAoi({ name, is_group: true, parent_id: currentFolder })
      notify({ type: 'success', message: 'Folder created successfully' })
      onCreateSuccess()
      handleClose()
    } catch (error) {
      notify({ type: 'error', message: `Failed to create folder: ${error.message || 'Unknown error'}` })
    } finally {
      stopLoading('createFolders')
    }
  }

  return (
    <>
      {type === 'button' ? (
        <Button variant="contained" sx={{ marginLeft: '10px' }} startIcon={<IconPlus size={18} />} onClick={handleClickOpen}>
          Create
        </Button>
      ) : (
        <Tooltip title="Add Folder">
          <IconButton onClick={handleClickOpen}>
            <IconFolderPlus size="18" />
          </IconButton>
        </Tooltip>
      )}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create Folder</DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent sx={{ width: '500px' }}>
            <TextField autoFocus margin="dense" id="name" name="name" label="Folder name" fullWidth variant="standard" />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

const AOIItemMenu = ({
  aoi,
  handleRenameAoi,
  handleDeleteAoi,
  handleSimplifyAoi,
  handleMoveAoi,
  handleDownloadAoi,
  handleConvexHullAoi
}) => {
  const [anchorEl, setAnchorEl] = React.useState(null)

  const handleClick = (event) => setAnchorEl(event.currentTarget)
  const handleClose = () => setAnchorEl(null)

  return (
    <>
      <IconButton onClick={handleClick} size="small">
        <IconDotsVertical size="18" />
      </IconButton>
      <StyledMenu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem
          onClick={() => {
            handleRenameAoi(aoi)
            handleClose()
          }}
          disableRipple
        >
          <IconPencilMinus size={18} style={{ marginRight: '10px' }} />
          Rename
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleMoveAoi(aoi)
            handleClose()
          }}
          disableRipple
        >
          <IconArrowBarRight size={18} style={{ marginRight: '10px' }} />
          Move To
        </MenuItem>
        {!aoi.is_group && [
          <MenuItem
            key="1"
            onClick={() => {
              handleSimplifyAoi(aoi)
              handleClose()
            }}
            disableRipple
          >
            <IconExchange size={18} style={{ marginRight: '10px' }} />
            Simplify
          </MenuItem>,
          <MenuItem
            key="2"
            onClick={() => {
              handleConvexHullAoi(aoi)
              handleClose()
            }}
            disableRipple
          >
            <IconBrandFeedly size={18} style={{ marginRight: '10px' }} />
            Convex Hull
          </MenuItem>,
          <MenuItem
            key="3"
            onClick={() => {
              handleDownloadAoi(aoi)
              handleClose()
            }}
            disableRipple
          >
            <IconDownload size={18} style={{ marginRight: '10px' }} />
            Download
          </MenuItem>
        ]}
        <MenuItem
          onClick={() => {
            handleClose()
            handleDeleteAoi(aoi)
          }}
          disableRipple
        >
          <IconTrash size={18} style={{ marginRight: '10px' }} color="red" />
          Delete
        </MenuItem>
      </StyledMenu>
    </>
  )
}

const StyledMenu = styled((props) => (
  <Menu
    elevation={0}
    anchorOrigin={{
      vertical: 'bottom',
      horizontal: 'right'
    }}
    transformOrigin={{
      vertical: 'top',
      horizontal: 'right'
    }}
    {...props}
  />
))(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: 6,
    marginTop: theme.spacing(1),
    minWidth: 180,
    color: theme.palette.mode === 'light' ? 'rgb(55, 65, 81)' : theme.palette.grey[300],
    boxShadow:
      'rgb(255, 255, 255) 0px 0px 0px 0px, rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px',
    '& .MuiMenu-list': {
      padding: '4px 0'
    },
    '& .MuiMenuItem-root': {
      '& .MuiSvgIcon-root': {
        fontSize: 18,
        color: theme.palette.text.secondary,
        marginRight: theme.spacing(1.5)
      },
      '&:active': {
        backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity)
      }
    }
  }
}))
