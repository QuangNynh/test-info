import * as React from 'react'

import AccessTimeIcon from '@mui/icons-material/AccessTime'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import { bytesToGB } from '../../utils/file'
import { requestUploadTask } from 'api/upload'
import { useParams } from 'react-router-dom'
import { useUppy } from 'contexts/UppyContext'

// const fileStatus = ['Ready', 'Pending', 'Uploading', 'Succeeded', 'Failed']

export default React.forwardRef(function UploadDialog({ prefix }, ref) {
  const [open, setOpen] = React.useState(false)
  const inputFilesRef = React.useRef(null)
  const inputFolderRef = React.useRef(null)
  const [files, setFiles] = React.useState([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(5)
  const uppy = useUppy()
  const { id } = useParams()

  React.useImperativeHandle(ref, () => ({
    setOpen,
    setFiles
  }))

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const isFileExists = (newFile) => {
    return files.some((existingFile) => {
      const existingPath = existingFile.webkitRelativePath || existingFile.name
      const newPath = newFile.webkitRelativePath || newFile.name
      return existingPath === newPath
    })
  }

  const handleFilesChange = (event) => {
    const newFiles = Array.from(event.target.files)
    const uniqueFiles = newFiles.filter((file) => !isFileExists(file))
    setFiles((prevFiles) => [...prevFiles, ...uniqueFiles.map((file) => ({ file: file, status: 'Ready' }))])
  }

  const handleFolderChange = (event) => {
    const newFiles = Array.from(event.target.files)
    const uniqueFiles = newFiles.filter((file) => !isFileExists(file))
    setFiles((prevFiles) => [...prevFiles, ...uniqueFiles.map((file) => ({ file: file, status: 'Ready' }))])
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    const items = event.dataTransfer.items
    const newFiles = []

    const processEntry = async (entry, path = '') => {
      if (entry.isFile) {
        return new Promise((resolve) => {
          entry.file((file) => {
            const relativePath = path + entry.name
            const newFile = new File([file], entry.name, {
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
        })
      } else if (entry.isDirectory) {
        const dirReader = entry.createReader()
        const entries = await new Promise((resolve) => {
          dirReader.readEntries((entries) => resolve(entries))
        })
        await Promise.all(entries.map((childEntry) => processEntry(childEntry, path + entry.name + '/')))
      }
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
      setFiles((prevFiles) => [...prevFiles, ...newFiles.map((file) => ({ file: file, status: 'Ready' }))])
    }

    await processItems()
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleClear = () => {
    setFiles([])
    setPage(0)
  }

  const handleUpload = () => {
    files.forEach((file) => {
      uppy.addFile({
        name: file.file.webkitRelativePath,
        type: file.file.type,
        data: file.file,
        meta: {
          storageId: id,
          prefix: prefix,
          relativePath: file.file.webkitRelativePath
        }
      })
      file.status = 'Uploading'
    })
    uppy.upload()
  }

  const getStatusCell = (file) => {
    const status = file.status
    switch (status) {
      case 'Ready':
        return <div style={{ color: 'green' }}>Ready</div>
      case 'Pending':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AccessTimeIcon fontSize="12" />
            Pending
          </div>
        )
      case 'Uploading':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'blue' }}>
            Uploading
            <CircularProgress size={12} />
          </div>
        )
      case 'Succeeded':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'green' }}>
            Succeeded
            <CheckCircleIcon fontSize="12" />
          </div>
        )
      case 'Failed':
        return <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'red' }}>Failed</div>
    }
  }

  React.useEffect(() => {
    uppy.on('upload-success', async (file, result) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.file.webkitRelativePath === file.data.webkitRelativePath ? { ...f, status: 'Succeeded' } : f))
      )

      await requestUploadTask({
        key: file.s3Multipart.key,
        storage_id: file.meta.storageId,
        prefix: file.meta.prefix,
        file_name: file.data.name
      })

      uppy.removeFile(file.id)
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
    <React.Fragment>
      <Button onClick={handleClickOpen} variant="contained" color="primary">
        Upload
      </Button>
      <Dialog fullWidth maxWidth="lg" open={open} onClose={handleClose}>
        <DialogTitle>Upload</DialogTitle>
        <DialogContent>
          <DialogContentText>Add the files you want to upload to the storage.</DialogContentText>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 120,
              border: '1px dashed #ccc',
              borderRadius: 2,
              margin: 2,
              fontSize: 14
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            Drag and drop files here or choose{' '}
            <span
              style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', padding: '0 4px' }}
              onClick={() => inputFilesRef.current.click()}
            >
              Add files
            </span>{' '}
            or{' '}
            <span
              style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', padding: '0 4px' }}
              onClick={() => inputFolderRef.current.click()}
            >
              Add folder
            </span>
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
          {files.length > 0 && (
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="simple table" size="small">
                <TableHead>
                  <TableRow>
                    <TableCell width="30%">File Name</TableCell>
                    <TableCell width="30%">Folder</TableCell>
                    <TableCell width="15%">File Size</TableCell>
                    <TableCell width="15%">File Type</TableCell>
                    <TableCell width="10%">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {files.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((file) => (
                    <TableRow key={file.file.name}>
                      <TableCell>
                        <Tooltip title={file.file.name}>
                          <div
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {file.file.name}
                          </div>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Tooltip title={file.file.webkitRelativePath.split('/').slice(0, -1).join('/')}>
                          <div
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {file.file.webkitRelativePath.split('/').slice(0, -1).join('/')}
                          </div>
                        </Tooltip>
                      </TableCell>
                      <TableCell>{bytesToGB(file.file.size)}</TableCell>
                      <TableCell>{file.file.type || '-'}</TableCell>
                      <TableCell>{getStatusCell(file)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={files.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
            <Button variant="text" onClick={handleClose}>
              Close
            </Button>
            <Box sx={{ flexGrow: 1 }} />
            <Button variant="outlined" onClick={handleClear}>
              Clear
            </Button>
            <Button variant="contained" onClick={handleUpload} disabled={files.length === 0}>
              Upload
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  )
})
