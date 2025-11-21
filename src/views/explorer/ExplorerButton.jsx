import { IconChevronRight } from '@tabler/icons-react'
import { useTheme } from '@mui/material/styles'
export default function ExplorerButton({ hiden, setControlVisible }) {
  const theme = useTheme()
  return (
    !hiden && (
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 0,
          zIndex: 3,
          width: 20,
          height: 70,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          color: theme.darkTextPrimary,
          backgroundColor: theme.palette.custom.paper,
          fontSize: 12,
          borderTopRightRadius: 10,
          borderBottomRightRadius: 10,
          cursor: 'pointer'
        }}
        className="clickable"
        onClick={() => setControlVisible(true)}
      >
        <IconChevronRight size={16} />
      </div>
    )
  )
}
