import { Box } from '@mui/system'
import Breadcrumb from 'components/Breadcrumb'
import React from 'react'

const Layout = ({ children, sx, ...props }) => {
  return (
    <Box p={3} display={'flex'} flexDirection={'column'} height={'100%'}>
      {!props.noBreadcrumb && <Breadcrumb endName={props.endName} />}
      <Box paddingTop={!props.noBreadcrumb ? 3 : 0} flexGrow={1} sx={sx} {...props}>
        {children}
      </Box>
    </Box>
  )
}

export default Layout
