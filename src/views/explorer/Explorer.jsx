import React from 'react'
import { useTheme } from '@mui/material/styles'
import { Box, Toolbar, Typography, IconButton, Slide, TextField, Autocomplete, Button, FormControlLabel, Checkbox } from '@mui/material'
import { KeyboardArrowLeft as KeyboardArrowLeftIcon } from '@mui/icons-material'

const CONTROL_WIDTH = '350px'

const Explorer = ({ controlVisible, toggleControlVisibility, children }) => {
  const theme = useTheme()

  return (
    <div style={{ position: 'absolute', height: '100%', top: 0, left: 0, zIndex: 2, display: 'flex', flexDirection: 'row' }}>
      <Slide direction="right" in={controlVisible} mountOnEnter unmountOnExit>
        <Box
          sx={{
            width: CONTROL_WIDTH,
            height: '100%',
            backgroundColor: theme.palette.secondary.main,
            boxShadow: '5px 0 5px -5px rgba(0, 0, 0, 0.5);',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: `1px solid ${theme.palette.divider}`
          }}
        >
          <Toolbar variant="dense" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ mr: 2, color: theme.palette.primary.light }}
              onClick={toggleControlVisibility}
            >
              <KeyboardArrowLeftIcon />
            </IconButton>
            <Typography variant="h5" color="inherit" component="div" sx={{ color: theme.palette.primary.light }}>
              Explorer
            </Typography>
          </Toolbar>
          <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>{children}</Box>
        </Box>
      </Slide>
    </div>
  )
}

export default Explorer
