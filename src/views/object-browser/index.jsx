import {
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Menu,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import { IconBucket, IconCode, IconDownload, IconPlayerEject, IconRefresh, IconTrash, IconUpload } from '@tabler/icons-react'
/* eslint-disable react/prop-types */
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react'
import { deleteObjects, downloadObjects, exploreStorage, getStorage } from 'api/cloud_storages'

import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import ConfirmDialog from 'components/ConfirmDialog'
import { bytesToGB } from 'utils/file'
import { formatDateTime } from 'utils/datetime'
import { useLoading } from 'hooks/useLoading'
import { useParams } from 'react-router-dom'
import { useNotification } from 'hooks/useNotification'
import { useUppy } from 'contexts/UppyContext'
import UploadDialog from './UploadDialog'
const ObjectBrowser = () => {
  const [storage, setStorage] = useState(null)
  const [prefix, setPrefix] = useState('')
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedIndexes, setSelectedIndexes] = useState([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const notify = useNotification()
  const { id } = useParams()
  const { startLoading, stopLoading } = useLoading()
  const uppy = useUppy()

  useEffect(() => {
    let keys = []

    const handleUploadStart = () => {
      keys = []
    }

    uppy.on('upload-start', handleUploadStart)

    uppy.on('upload-success', async (file) => {
      keys.push(file.s3Multipart.key)
    })
  }, [uppy])

  const selectedObjects = useMemo(() => {
    return rows.filter((row) => selectedIndexes.includes(row.id))
  }, [selectedIndexes, rows])

  const fetchStorage = useCallback(async () => {
    try {
      startLoading('fetchStorage')
      const response = await getStorage(id)
      setStorage(response)
    } catch (error) {
      notify({ type: 'error', message: 'Failed to fetch storages' })
    } finally {
      stopLoading('fetchStorage')
    }
  }, [id, startLoading, stopLoading, notify])

  const getContentFromResponse = useCallback((response) => {
    // Early return nếu không có response
    if (!response) return []

    const commonPrefixes = response?.CommonPrefixes || []
    const contents = response?.Contents || []
    const rows = []
    let idCounter = 1

    // Validate dữ liệu trước khi xử lý
    if (Array.isArray(commonPrefixes)) {
      commonPrefixes.forEach((prefix) => {
        if (prefix && prefix.Prefix) {
          rows.push({
            id: idCounter++,
            name: prefix.Prefix,
            displayName: prefix.Prefix.split('/').slice(-2, -1)[0] || '',
            lastModified: '',
            size: '',
            type: 'folder'
          })
        }
      })
    }

    if (Array.isArray(contents)) {
      contents.forEach((content) => {
        if (content && content.Key) {
          rows.push({
            id: idCounter++,
            name: content.Key,
            displayName: content.Key.split('/').pop() || '',
            lastModified: content.LastModified ? formatDateTime(content.LastModified) : '',
            size: content.Size ? bytesToGB(content.Size) : '',
            type: 'file',
            eTag: content.ETag ? content.ETag.slice(1, -1) : '',
            presignedUrl: content.PresignedUrl || ''
          })
        }
      })
    }

    return rows
  }, [])

  const explore = useCallback(
    async (newPrefix = '') => {
      try {
        setRows([])
        setIsLoading(true)
        startLoading('exploreStorage')
        setPrefix(newPrefix)
        const response = await exploreStorage({ storage_id: id, prefix: newPrefix })
        const rows = getContentFromResponse(response)
        setRows(rows)
      } catch (error) {
        notify({ type: 'error', message: 'Failed to explore storage' })
        console.error(error)
      } finally {
        setIsLoading(false)
        stopLoading('exploreStorage')
      }
    },
    [startLoading, id, getContentFromResponse, notify, stopLoading]
  )

  const handleRowClick = useCallback(
    (row) => {
      if (row.type === 'folder') {
        explore(row.name)
      } else {
        setSelectedIndexes([row.id])
      }
    },
    [explore]
  )

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = rows.map((row) => row.id)
      setSelectedIndexes(newSelected)
      return
    }
    setSelectedIndexes([])
  }

  const handleCheckboxClick = (event, id) => {
    event.stopPropagation()
    const selectedIndex = selectedIndexes.indexOf(id)
    let newSelected = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedIndexes, id)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedIndexes.slice(1))
    } else if (selectedIndex === selectedIndexes.length - 1) {
      newSelected = newSelected.concat(selectedIndexes.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(selectedIndexes.slice(0, selectedIndex), selectedIndexes.slice(selectedIndex + 1))
    }

    setSelectedIndexes(newSelected)
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleRefresh = useCallback(() => {
    explore(prefix)
  }, [explore, prefix])

  const handleDelete = useCallback(async () => {
    const selectedKeys = []
    const selectedPrefixes = []
    selectedObjects.forEach((object) => {
      if (object.type === 'file') {
        selectedKeys.push(object.name)
      } else {
        selectedPrefixes.push(object.name)
      }
    })
    try {
      startLoading('deleteObjects')
      await deleteObjects({ storage_id: storage.id, prefixes: selectedPrefixes, keys: selectedKeys })
      notify({ type: 'success', message: 'Objects deleted successfully' })
      explore(prefix)
      setSelectedIndexes([])
    } catch (error) {
      notify({ type: 'error', message: 'Failed to delete objects' })
    } finally {
      stopLoading('deleteObjects')
    }
  }, [storage, selectedObjects, startLoading, stopLoading, notify, explore, prefix])

  const handleDownload = useCallback(async () => {
    const selectedKeys = []
    const selectedPrefixes = []
    selectedObjects.forEach((object) => {
      if (object.type === 'file') {
        selectedKeys.push(object.name)
      } else {
        selectedPrefixes.push(object.name)
      }
    })
    try {
      const url = selectedObjects[0].presignedUrl

      const link = document.createElement('a')
      link.href = url
      link.download = selectedObjects.displayName
      document.body.appendChild(link)
      window.open(url, '_blank')
      document.body.removeChild(link)

      window.URL.revokeObjectURL(url)
      setSelectedIndexes([])
    } catch (error) {
      notify({ type: 'error', message: 'Failed to download objects' })
    }
  }, [storage, selectedObjects, startLoading, stopLoading, notify, explore, prefix])

  const handleFilesChange = useCallback(
    (event) => {
      const files = event.target.files
      for (const file of files) {
        uppy.addFile({
          name: file.name,
          type: file.type,
          data: file,
          meta: {
            storageId: id,
            prefix: prefix
          }
        })
      }
      uppy.upload()
      event.target.value = null
    },
    [prefix, id, uppy]
  )

  const handleFolderChange = useCallback(
    (event) => {
      const files = event.target.files
      for (const file of files) {
        uppy.addFile({
          name: file.webkitRelativePath,
          type: file.type,
          data: file,
          meta: {
            storageId: id,
            prefix: prefix
          }
        })
      }
      uppy.upload()
      event.target.value = null
    },
    [prefix, id, uppy]
  )

  useEffect(() => {
    fetchStorage()
    explore()
  }, [])

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column', height: '100%' }} noBreadcrumb>
      <StorageHeader
        storage={storage}
        onRefresh={handleRefresh}
        handleFilesChange={handleFilesChange}
        handleFolderChange={handleFolderChange}
        prefix={prefix}
      />
      <BreadcrumbsNav prefix={prefix} onExplore={explore} />
      <ContentArea
        rows={rows}
        isLoading={isLoading}
        selectedIndexes={selectedIndexes}
        page={page}
        rowsPerPage={rowsPerPage}
        handleSelectAllClick={handleSelectAllClick}
        handleCheckboxClick={handleCheckboxClick}
        handleChangePage={handleChangePage}
        handleChangeRowsPerPage={handleChangeRowsPerPage}
        onRowClick={handleRowClick}
        selectedObjects={selectedObjects}
        onDelete={handleDelete}
        onDownload={handleDownload}
        storage_id={id}
        prefix={prefix}
      />
    </BreadcrumbsLayout>
  )
}

const StorageHeader = React.memo(({ storage, onRefresh, handleFilesChange, handleFolderChange, prefix }) => {
  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  function handleUploadFile() {
    inputFilesRef.current.click()
    handleClose()
  }

  function handleUploadFolder() {
    inputFolderRef.current.click()
    handleClose()
  }

  const inputFilesRef = React.useRef(null)
  const inputFolderRef = React.useRef(null)

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        // backgroundColor: 'white',
        borderRadius: '14px 14px 0 0'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {storage && (
          <>
            <IconBucket size="32" />
            <Box>
              <Typography variant="h4" component="div">
                {storage?.bucket}
              </Typography>
            </Box>
            <Box sx={{ borderLeft: '1px #ccc solid', pl: 2 }}>
              <Typography variant="h4" component="div">
                {storage?.name}
              </Typography>
              <Typography variant="body2" component="div">
                {storage?.description}
              </Typography>
            </Box>
          </>
        )}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button variant="outlined" startIcon={<IconRefresh size="16" />} onClick={onRefresh}>
          Refresh
        </Button>
        {/* <Button
          variant="contained"
          color="primary"
          id="basic-button"
          aria-controls={open ? 'basic-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleClick}
          startIcon={<IconUpload size="16" />}
        >
          Upload
        </Button> */}
        <UploadDialog prefix={prefix} />
        <Menu
          id="basic-menu"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          MenuListProps={{
            'aria-labelledby': 'basic-button'
          }}
        >
          <MenuItem onClick={handleUploadFile}>Upload Files</MenuItem>
          <MenuItem onClick={handleUploadFolder}>Upload Folder</MenuItem>
        </Menu>
        <input type="file" multiple onChange={handleFilesChange} style={{ display: 'none' }} ref={inputFilesRef}></input>
        <input
          type="file"
          webkitdirectory="true"
          // eslint-disable-next-line react/no-unknown-property
          directiory="true"
          ref={inputFolderRef}
          style={{ display: 'none' }}
          onChange={handleFolderChange}
        />
      </Box>
    </Box>
  )
})

const BreadcrumbsNav = React.memo(({ prefix, onExplore }) => {
  const [open, setOpen] = React.useState(false)
  const [newPath, setNewPath] = React.useState('')

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleCreatePath = () => {
    onExplore(prefix + newPath + '/')
    setOpen(false)
    setNewPath('')
  }
  return (
    <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
          overflowX: 'auto',
          marginRight: '16px',
          minWidth: 0
        }}
      >
        <Breadcrumbs
          aria-label="breadcrumb"
          maxItems={100}
          sx={{
            whiteSpace: 'nowrap',
            '& .MuiBreadcrumbs-ol': {
              flexWrap: 'nowrap'
            }
          }}
        >
          <Link underline="hover" color="inherit" sx={{ cursor: 'pointer' }} onClick={() => onExplore()}>
            Root
          </Link>
          {prefix.split('/').map((segment, index) => {
            const routeTo =
              prefix
                .split('/')
                .slice(0, index + 1)
                .join('/') + '/'
            const isLast = index === prefix.split('/').length - 1
            return isLast ? (
              <Typography key={segment} color="text.primary">
                {segment}
              </Typography>
            ) : (
              <Link key={segment} color="inherit" sx={{ cursor: 'pointer' }} onClick={() => onExplore(routeTo)}>
                {segment}
              </Link>
            )
          })}
        </Breadcrumbs>
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Button variant="outlined" startIcon={<IconCode size="16" />} onClick={handleClickOpen}>
          Create Path
        </Button>
      </div>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Choose or create a new path</DialogTitle>
        <DialogContent fullWidth>
          <Box>
            <Typography variant="subtitle1" component="div">
              Current Path: {prefix + '/'}
            </Typography>
          </Box>
          <TextField label="New Folder Path" sx={{ mt: 2 }} fullWidth value={newPath} onChange={(e) => setNewPath(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleCreatePath}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
})

const ContentArea = React.memo(
  ({
    rows,
    selectedIndexes,
    page,
    rowsPerPage,
    handleSelectAllClick,
    handleCheckboxClick,
    handleChangePage,
    handleChangeRowsPerPage,
    onRowClick,
    selectedObjects,
    onDelete,
    onDownload,
    storage_id,
    prefix
  }) => {
    const uppy = useUppy()
    const [dragOver, setDragOver] = useState(false)
    const dragCounter = useRef(0)

    const handleDragOver = (event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    const handleDragEnter = (event) => {
      event.preventDefault()
      event.stopPropagation()
      dragCounter.current++
      setDragOver(true)
    }

    const handleDragLeave = (event) => {
      event.preventDefault()
      event.stopPropagation()
      dragCounter.current--
      if (dragCounter.current === 0) {
        setDragOver(false)
      }
    }

    const handleDrop = (event) => {
      event.preventDefault()
      event.stopPropagation()
      dragCounter.current = 0
      setDragOver(false)
      const files = event.dataTransfer.files
      for (const file of files) {
        uppy.addFile({
          name: file.name,
          type: file.type,
          data: file,
          meta: {
            storageId: storage_id,
            prefix: prefix
          }
        })
      }
      uppy.upload()
    }

    const isSelected = (id) => selectedIndexes.indexOf(id) !== -1
    const visibleRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

    return (
      <Box
        sx={{ flexGrow: 1, display: 'flex', position: 'relative', height: '50dvh' }}
        // onDragOver={handleDragOver}
        // onDragEnter={handleDragEnter}
        // onDragLeave={handleDragLeave}
        // onDrop={handleDrop}
      >
        <Box
          sx={{
            display: dragOver ? 'block' : 'none',
            position: 'absolute',
            zIndex: 10,
            // backgroundColor: '#ccc',
            opacity: 0.3,
            width: '100%',
            height: '100%',
            border: dragOver ? '2px dashed #000' : 'none',
            transition: 'all 0.2s ease-in-out'
          }}
        />
        <Box
          sx={{
            height: '100%',
            width: selectedObjects.length > 0 ? 'calc(100% - 300px)' : '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <TableContainer component={Paper} sx={{ border: 0, flex: 1 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedIndexes.length > 0 && selectedIndexes.length < rows.length}
                      checked={rows.length > 0 && selectedIndexes.length === rows.length}
                      onChange={handleSelectAllClick}
                    />
                  </TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Last Modified</TableCell>
                  <TableCell>Size</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleRows.map((row) => {
                  const isItemSelected = isSelected(row.id)

                  return (
                    <TableRow
                      hover
                      onClick={() => onRowClick(row)}
                      role="checkbox"
                      aria-checked={isItemSelected}
                      tabIndex={-1}
                      key={row.id}
                      selected={isItemSelected}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox checked={isItemSelected} onClick={(event) => handleCheckboxClick(event, row.id)} />
                      </TableCell>
                      <TableCell>{row.displayName}</TableCell>
                      <TableCell>{row.lastModified}</TableCell>
                      <TableCell>{row.size}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={rows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ overflow: 'hidden' }}
          />
        </Box>
        {selectedObjects.length > 0 && (
          <Box sx={{ width: '300px', p: 2, border: '#ccc 1px solid' }}>
            <ItemInfo info={selectedObjects} handleDelete={onDelete} handleDownload={onDownload} />
          </Box>
        )}
      </Box>
    )
  }
)

const ItemInfo = React.memo(({ info, handleDelete, handleDownload }) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Box sx={{ p: 1, mb: 1, borderBottom: '#ccc 1px solid', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4" component="div">
          Object Info
        </Typography>
        <IconPlayerEject size="20" />
      </Box>
      {info.length === 1 && info[0].type === 'file' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: 2, borderBottom: '#ccc 1px solid' }}>
          <InfoItem title="Name" value={info[0]?.name} />
          <InfoItem title="Size" value={info[0]?.size} />
          <InfoItem title="Last Modified" value={info[0]?.lastModified} />
          <InfoItem title="ETag" value={info[0]?.eTag} />
        </Box>
      )}
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        {info.length === 1 && info[0].type === 'file' && (
          <Button variant="outlined" color="primary" fullWidth endIcon={<IconDownload size={16} />} onClick={() => handleDownload()}>
            Download
          </Button>
        )}

        <Button variant="outlined" color="error" fullWidth endIcon={<IconTrash size={16} />} onClick={() => setOpen(true)}>
          Delete
        </Button>
      </Box>
      <ConfirmDialog
        open={open}
        title={'Delete Collection'}
        content={'Are you sure to delete files?'}
        handleConfirm={handleDelete}
        handleClose={() => setOpen(false)}
      />
    </>
  )
})

const InfoItem = React.memo(({ title, value }) => (
  <Box>
    <Typography variant="h6" component="div">
      {title}
    </Typography>
    <Typography
      variant="body2"
      component="div"
      sx={{
        wordBreak: 'break-word' // Cho phép xuống dòng khi từ dài quá
      }}
    >
      {value}
    </Typography>
  </Box>
))

export default ObjectBrowser
