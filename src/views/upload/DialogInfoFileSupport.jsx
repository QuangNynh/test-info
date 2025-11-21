import { Close } from "@mui/icons-material"
import {
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Link,
  Paper,
  Typography
} from "@mui/material"
import { Box } from "@mui/system"
import config from "config"
import { useEffect, useState } from "react"
import formatsData from "./dataMd"

const DialogInfoFileSupport = ({ open, onClose }) => {
  const [formats, setFormats] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Loại bỏ file template.md nếu có
    const filteredData = formatsData.filter(
      (item) => !item.fileName.includes('template')
    )
    
    // Chia formats thành 2 cột
    const columns = [[], []]
    filteredData.forEach((format, index) => {
      columns[index % 2].push(format)
    })
    
    setFormats(columns)
  }, [])

  const handleFormatClick = (fileName) => {
    // Remove .md extension
    const formatName = fileName.replace(/\.md$/, '')
    const docPath = `${config.basename}/docs/file-formats/${formatName}`
    const fullUrl = window.location.origin + docPath
    window.open(fullUrl, '_blank')
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Supported File Formats</DialogTitle>

      <DialogContent>
        <Box display="flex" justifyContent="flex-end" sx={{ position: 'absolute', top: 10, right: 10 }}>
          <Close onClick={onClose} sx={{ cursor: 'pointer', fontSize: 16 }} />
        </Box>
        <Typography variant="body2" sx={{ mb: 2 }}>
          The system only supports specific file formats. Files with unsupported formats will be rejected.
          Click on a format name to view detailed documentation.
        </Typography>
        <Paper variant="outlined" sx={{ p: 2 }}>
          {loading ? (
            <Grid container justifyContent="center" sx={{ py: 4 }}>
              <CircularProgress />
            </Grid>
          ) : formats.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
              No formats available
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {formats.map((column, colIndex) => (
                <Grid item xs={12} md={6} key={colIndex}>
                  {column.map((format) => (
                    <Typography
                      key={format.fileName}
                      component="div"
                      sx={{
                        mb: 1,
                        '&:last-child': {
                          mb: 0
                        }
                      }}
                    >
                      <Link
                        component="button"
                        variant="body2"
                        onClick={() => handleFormatClick(format.fileName)}
                        sx={{
                          cursor: 'pointer',
                          textDecoration: 'none',
                          display: 'block',
                          textAlign: 'left',
                          '&:hover': {
                            textDecoration: 'underline'
                          }
                        }}
                      >
                        {format.displayName}
                      </Link>
                    </Typography>
                  ))}
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>
      </DialogContent>
    </Dialog>
  )
}

export default DialogInfoFileSupport