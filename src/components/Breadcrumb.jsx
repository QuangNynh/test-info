import React from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { Breadcrumbs, Link, Typography } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'

function formatPathSegment(segment) {
  const words = segment.split('-')

  return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
}

const Breadcrumb = ({ endName }) => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)
  return (
    <Breadcrumbs aria-label="breadcrumb">
      <Link underline="hover" component={RouterLink} to="/" color="inherit" sx={{ display: 'flex', alignItems: 'center' }}>
        <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
        Admin
      </Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`
        const isLast = index === pathnames.length - 1
        return isLast ? (
          <Typography key={name} color="text.primary">
            {endName ? endName : formatPathSegment(name)}
          </Typography>
        ) : (
          <Link underline="hover" key={name} component={RouterLink} to={routeTo} color="inherit">
            {formatPathSegment(name)}
          </Link>
        )
      })}
    </Breadcrumbs>
  )
}

export default Breadcrumb
