import React from 'react'
import { Box } from '@mui/system'

const MapButton = ({ icon, title, onClick }) => {
  return (
    <Box
      sx={{
        width: '60px',
        height: '60px',
        backgroundColor: 'white',
        borderRadius: '4px',
        boxShadow: '0 0 4px rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        cursor: 'pointer',
        margin: '10px'
      }}
      onClick={onClick}
    >
      {icon}
      <div style={{ fontSize: '10px' }}>{title}</div>
    </Box>
  )
}

export default MapButton
