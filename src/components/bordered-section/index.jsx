import React from 'react'
import SvgIcon from '@mui/material/SvgIcon'
import styles from './index.module.scss'
import { Box } from '@mui/material'

function BorderedSection({ icon, title, children, margin, sx }) {
  const containerStyle = {
    ...(margin && { margin })
  }
  return (
    <Box className={styles.mainContainer} style={containerStyle} sx={{ ...sx }}>
      <div className={styles.header}>
        <div className={styles.headerBorderBefore}></div>
        {(icon || title) && (
          <div className={styles.headerTitle}>
            {icon && <SvgIcon component={icon} />}
            {title && <span className={styles.title}>{title}</span>}
          </div>
        )}
        <div className={styles.headerBorderAfter}></div>
      </div>
      <div className={styles.childrenContainer}>{children}</div>
    </Box>
  )
}

export default BorderedSection
