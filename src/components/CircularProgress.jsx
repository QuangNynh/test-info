import * as React from 'react'
import PropTypes from 'prop-types'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { IconCircleCheck } from '@tabler/icons-react'

export default function CircularProgressWithLabel(props) {
  return (
    <React.Fragment>
      {props.value === 100 ? (
        <IconCircleCheck size={24} color="green" />
      ) : (
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <CircularProgress {...props} />
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant="caption" component="div" color="text.secondary">
              {`${Math.round(props.value)}%`}
            </Typography>
          </Box>
        </Box>
      )}
    </React.Fragment>
  )
}
CircularProgressWithLabel.propTypes = {
  /**
   * The value of the progress indicator for the determinate variant.
   * Value between 0 and 100.
   * @default 0
   */
  value: PropTypes.number.isRequired
}
