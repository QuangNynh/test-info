import '@uppy/core/dist/style.css'
import '@uppy/dashboard/dist/style.css'

import { AccessTime as AccessTimeIcon, CheckCircle as CheckCircleIcon, Error as ErrorIcon, Info as InfoIcon } from '@mui/icons-material'
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,

  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import React, { useState } from 'react'
import DialogInfoFileSupport from './DialogInfoFileSupport'

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { useTheme } from '@mui/material/styles'
import { useUppy } from 'contexts/UppyContext'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'

const ROW_PER_PAGE = 5

const UploadPage = () => {
  const theme = useTheme()
  const inputFilesRef = React.useRef(null)
  const inputFolderRef = React.useRef(null)
  const [files, setFiles] = useState([])
  const [openInfo, setOpenInfo] = useState(false)
  const [page, setPage] = useState(0)
  const [dragActive, setDragActive] = useState(false)

  const uppy = useUppy()
  const totalPages = Math.ceil(files.length / ROW_PER_PAGE)
  const paginatedFiles = files.slice(page * ROW_PER_PAGE, (page + 1) * ROW_PER_PAGE)

  const processFiles = (fileList) => {
    const fileObjects = Array.from(fileList).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      path: file.webkitRelativePath || file.name,
      status: 'Ready'
    }))

    setFiles((prev) => [...prev, ...fileObjects])
  }

  const handleFileSelect = (event) => {
    const selectedFiles = event.target.files
    processFiles(selectedFiles)

    event.target.value = ''
  }

  const handleFolderSelect = (event) => {
    const selectedFiles = event.target.files
    processFiles(selectedFiles)
    event.target.value = ''
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(true)
  }

  const handleDragEnter = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
  }

  const isFileExists = (newFile) => {
    return files.some((existingFile) => {
      const existingPath = existingFile.webkitRelativePath || existingFile.name
      const newPath = newFile.webkitRelativePath || newFile.name
      return existingPath === newPath
    })
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)

    const items = event.dataTransfer.items
    const newFiles = []

    const processEntry = async (entry, path = '') => {
      return new Promise((resolve) => {
        if (entry.isFile) {
          entry.file((file) => {
            const relativePath = path + entry.name
            const newFile = new File([file], file.name, {
              type: file.type,
              lastModified: file.lastModified
            })

            Object.defineProperty(newFile, 'webkitRelativePath', {
              value: relativePath
            })

            if (!isFileExists(newFile)) {
              newFiles.push(newFile)
            }

            resolve()
          })
        } else if (entry.isDirectory) {
          const reader = entry.createReader()
          reader.readEntries(async (entries) => {
            await Promise.all(entries.map((child) => processEntry(child, path + entry.name + '/')))
            resolve()
          })
        }
      })
    }

    const processItems = async () => {
      const promises = []
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        if (item.kind === 'file') {
          const entry = item.webkitGetAsEntry()
          if (entry) {
            promises.push(processEntry(entry))
          }
        }
      }
      await Promise.all(promises)
    }

    await processItems()

    // Convert to enriched file objects like processFiles()
    const enrichedFiles = newFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      path: file.webkitRelativePath || file.name,
      status: 'Ready'
    }))

    setFiles((prev) => [...prev, ...enrichedFiles])
  }

  const handleUpload = () => {
    files.forEach((file) => {
      uppy.addFile({
        name: file.file.name,
        type: file.file.type,
        data: file.file,
        meta: {
          relativePath: file.file.webkitRelativePath || null,
          option: 'magic-upload'
        }
      })
      file.status = 'Uploading'
    })
    uppy.upload()
  }

  const handleDeleteFile = (fileId) => {
    setFiles((prevFiles) => {
      const updatedFiles = prevFiles.filter((f) => f.id !== fileId)
      const newTotalPages = Math.ceil(updatedFiles.length / ROW_PER_PAGE)
      if (page >= newTotalPages && newTotalPages > 0) {
        setPage(newTotalPages - 1)
      } else if (updatedFiles.length === 0) {
        setPage(0)
      }

      return updatedFiles
    })
  }

  const getStatusCell = (file) => {
    const status = file.status
    switch (status) {
      case 'Ready':
        return <div style={{ color: 'green' }}>Ready</div>
      case 'Pending':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AccessTimeIcon fontSize="small" />
            Pending
          </div>
        )
      case 'Uploading':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'blue' }}>
            Uploading
            <CircularProgress size={16} />
          </div>
        )
      case 'Succeeded':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'green' }}>
            Succeeded
            <CheckCircleIcon fontSize="small" />
          </div>
        )
      case 'Failed':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'red' }}>
            Failed
            <ErrorIcon fontSize="small" />
          </div>
        )
      default:
        return <div>Unknown</div>
    }
  }

  const handlePageChange = (event, newPage) => {
    setPage(newPage - 1)
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleClear = () => {
    setFiles([])
    setPage(0)
  }

  React.useEffect(() => {
    uppy.on('upload-success', (file, result) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.file.webkitRelativePath === file.data.webkitRelativePath ? { ...f, status: 'Succeeded' } : f))
      )
    })

    uppy.on('upload-progress', (file, progress) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.file.webkitRelativePath === file.data.webkitRelativePath ? { ...f, status: 'Uploading' } : f))
      )
    })

    uppy.on('upload-error', (file, error) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.file.webkitRelativePath === file.data.webkitRelativePath ? { ...f, status: 'Failed' } : f))
      )
    })

    return () => {
      uppy.off('upload-success')
      uppy.off('upload-progress')
      uppy.off('upload-error')
    }
  }, [uppy])

  return (
    <BreadcrumbsLayout>
      <Box sx={{ maxWidth: '100%' }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
          <Typography variant="h2" fontWeight="bold">
            Upload
          </Typography>
        </Stack>
      </Box>

      <Typography variant="body2" sx={{ mb: 3 }}>
        Uploaded images will automatically be categorized and ingested into their respective collections.
      </Typography>

      <Paper
        sx={{
          border: `1px dashed ${theme.palette.divider}`,
          p: 6,
          textAlign: 'center'
        }}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        Drag and drop files here or choose
        <span
          style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', padding: '0 4px' }}
          onClick={() => inputFilesRef.current.click()}
        >
          Add files
        </span>
        or
        <span
          style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', padding: '0 4px' }}
          onClick={() => inputFolderRef.current.click()}
        >
          Add folder
        </span>
        <input type="file" ref={inputFilesRef} multiple onChange={handleFileSelect} style={{ display: 'none' }} />
        <input
          type="file"
          ref={inputFolderRef}
          webkitdirectory="true"
          directory="true"
          multiple
          onChange={handleFolderSelect}
          style={{ display: 'none' }}
        />
      </Paper>

      <Stack direction="row" alignItems="center" sx={{ mt: 3, mb: 1 }}>
        <Typography variant="h2" fontWeight="bold">
          Files and folder
        </Typography>
      </Stack>

      <Box display="flex" justifyContent="space-between" py={2}>
        <Box>
          <Box display="flex" alignItems="center">
            <Typography variant="body1">Our system works best with certain file formats. Click this document for the supported formats.</Typography>
            <Box sx={{ display: 'flex', cursor: 'pointer', marginLeft: 1, alignItems: 'center', gap: 1, '&:hover': { color: theme.palette.primary.main, '& *': { color: theme.palette.primary.main } } }} onClick={() => setOpenInfo(true)}>
              <InfoIcon sx={{ fontSize: 16 }} />
            </Box>
          </Box>
          <Typography variant="body1">All files and folders in this table will be uploaded.</Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="outlined" onClick={handleClear} sx={{ color: theme.palette.text.primary }}>
            Clear
          </Button>
          <Button variant="contained" onClick={handleUpload} disabled={files.length === 0}>
            Upload
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width="30%">File Name</TableCell>
              <TableCell width="30%">Folder</TableCell>
              <TableCell width="15%">File Size</TableCell>
              <TableCell width="15%">File Type</TableCell>
              <TableCell width="5%">Status</TableCell>
              <TableCell width="5%" align="center">
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedFiles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No files or folder selected yet.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedFiles.map((fileObj) => {
                const folderPath = fileObj.path ? fileObj.path.split('/').slice(0, -1).join('/') : ''

                return (
                  <TableRow key={fileObj.id} hover>
                    <TableCell>
                      <Typography variant="body2">{fileObj.name}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {folderPath || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatFileSize(fileObj.size)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{fileObj.type || 'Unknown'}</Typography>
                    </TableCell>
                    <TableCell>{getStatusCell(fileObj)}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        onClick={() => handleDeleteFile(fileObj.id)}
                        size="small"
                        color="error"
                        sx={{ '&:hover': { backgroundColor: 'rgba(211, 47, 47, 0.04)' } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {files.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination count={totalPages} page={page + 1} onChange={handlePageChange} color="primary" />
        </Box>
      )}

      <DialogInfoFileSupport open={openInfo} onClose={() => setOpenInfo(false)} />
    </BreadcrumbsLayout>
  )
}

export default UploadPage
