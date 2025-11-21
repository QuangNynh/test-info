import * as React from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import CloseIcon from '@mui/icons-material/Close'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import Slide from '@mui/material/Slide'
import { forwardRef, useImperativeHandle } from 'react'
import ReactPlayer from 'react-player'
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

const VideoPreview = forwardRef((_, ref) => {
  const [open, setOpen] = React.useState(false)
  const [videoList, setVideoList] = React.useState([])
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [title, setTitle] = React.useState('')

  const handleClickOpen = (item) => {
    const videos = Array.isArray(item.videoPreviewHref) ? item.videoPreviewHref : [item.videoPreviewHref]
    setVideoList(videos)
    setCurrentIndex(0)
    setTitle(item.id)
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : videoList.length - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < videoList.length - 1 ? prev + 1 : 0))
  }

  const currentVideo = videoList[currentIndex] || ''

  useImperativeHandle(ref, () => ({
    open: handleClickOpen
  }))

  return (
    <React.Fragment>
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        slots={{
          transition: Transition
        }}
      >
        <AppBar sx={{ position: 'relative' }}>
          <Toolbar>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
              {title} {videoList.length > 1 && `(${currentIndex + 1}/${videoList.length})`}
            </Typography>
            <IconButton edge="end" color="inherit" onClick={handleClose} aria-label="close">
              <CloseIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 72px)', position: 'relative' }}>
          {videoList.length > 1 && (
            <IconButton
              onClick={handlePrevious}
              sx={{
                position: 'absolute',
                left: 20,
                zIndex: 10
              }}
              size="large"
              variant="outlined"
              aria-label="previous video"
            >
              <IconChevronLeft />
            </IconButton>
          )}

          <ReactPlayer src={currentVideo} controls style={{ width: '90%', height: '90%' }} />

          {videoList.length > 1 && (
            <IconButton
              onClick={handleNext}
              sx={{
                position: 'absolute',
                right: 20,
                zIndex: 10
              }}
              size="large"
              variant="outlined"
              aria-label="next video"
            >
              <IconChevronRight />
            </IconButton>
          )}
        </Box>
      </Dialog>
    </React.Fragment>
  )
})

export default VideoPreview
