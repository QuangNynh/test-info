import React from 'react'
import { useTheme } from '@mui/material/styles'
import { Box, Toolbar, Typography, IconButton, Slide, TextField, Autocomplete, Button, FormControlLabel, Checkbox } from '@mui/material'
import { KeyboardArrowLeft as KeyboardArrowLeftIcon } from '@mui/icons-material'
import { getCountries, getAdm1, getAdm2, getAdm3, getAdm1Geojson, getAdm2Geojson, getAdm3Geojson } from 'api/region_boundary'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import { useNotification } from 'hooks/useNotification'
import { createAoi } from 'api/aoi'
import { useAOIContext } from 'contexts/AOIContext'
import { MapModule } from 'modules/MapModule'

const CONTROL_WIDTH = '350px'

const useRegionData = (fetchFunction, dependencyArray, resetDependents, updateGeometry, getDetailFunction = null) => {
  const [data, setData] = React.useState([])
  const [selected, setSelected] = React.useState(null)

  React.useEffect(() => {
    const fetchData = async () => {
      if (dependencyArray.every((dep) => dep)) {
        const res = await fetchFunction(...dependencyArray)
        setData(res)
      } else {
        setData([])
      }
    }
    fetchData()
  }, dependencyArray)

  const handleSelect = async (newValue) => {
    setSelected(newValue)
    resetDependents()
    if (newValue) {
      if (getDetailFunction) {
        const detailRes = await getDetailFunction(newValue.code)
        updateGeometry(detailRes.geometry)
      } else {
        updateGeometry(newValue.geometry)
      }
    } else {
      updateGeometry(null)
    }
  }

  return [data, selected, handleSelect, setSelected]
}

const RegionAutocomplete = ({ options, label, onChange, value, sx }) => (
  <Autocomplete
    disablePortal
    options={options}
    sx={sx}
    renderInput={(params) => <TextField {...params} label={label} />}
    onChange={(event, newValue) => onChange(newValue)}
    value={value}
    getOptionLabel={(option) => option?.name || ''}
    isOptionEqualToValue={(option, value) => option?.code === value?.code}
    renderOption={(props, option) => (
      <li {...props} key={option.code}>
        <span>{option.name}</span>
      </li>
    )}
  />
)

const CreateAoiDialog = ({ handleCreate }) => {
  const [open, setOpen] = React.useState(false)

  const handleClickOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  return (
    <React.Fragment>
      <Button variant="outlined" onClick={handleClickOpen} fullWidth>
        Create AOI
      </Button>
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{
          component: 'form',
          onSubmit: (event) => {
            event.preventDefault()
            const formData = new FormData(event.currentTarget)
            const formJson = Object.fromEntries(formData.entries())
            const name = formJson.name
            handleCreate(name)
            handleClose()
          }
        }}
      >
        <DialogTitle>Create AOI</DialogTitle>
        <DialogContent sx={{ width: '500px' }}>
          <TextField autoFocus margin="dense" id="name" name="name" label="AOI name" fullWidth variant="standard" />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  )
}

const LeftControlContent = ({ updateGeometry, handleCreate }) => {
  const resetState = () => {
    setStateDirect(null)
    setDistrictDirect(null)
    setSubDistrictDirect(null)
  }

  const resetDistrict = () => {
    setDistrictDirect(null)
    setSubDistrictDirect(null)
  }

  const resetSubDistrict = () => {
    setSubDistrictDirect(null)
  }

  const [countries, country, setCountry, setCountryDirect] = useRegionData(getCountries, [], resetState, updateGeometry)

  const [states, state, setState, setStateDirect] = useRegionData(getAdm1, [country?.code], resetDistrict, updateGeometry, getAdm1Geojson)

  const [districts, district, setDistrict, setDistrictDirect] = useRegionData(
    getAdm2,
    [country?.code, state?.code],
    resetSubDistrict,
    updateGeometry,
    getAdm2Geojson
  )

  const [subDistricts, subDistrict, setSubDistrict, setSubDistrictDirect] = useRegionData(
    getAdm3,
    [country?.code, state?.code, district?.code],
    resetSubDistrict,
    updateGeometry,
    getAdm3Geojson
  )

  return (
    <Box sx={{ width: '100%', height: 'calc(100% - 48px)', p: 3, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flexGrow: 1 }}>
        <RegionAutocomplete options={countries} label="Country" onChange={setCountry} value={country} sx={{ width: '100%' }} />
        <RegionAutocomplete options={states} label="State" onChange={setState} value={state} sx={{ width: '100%', mt: 1 }} />
        <RegionAutocomplete options={districts} label="District" onChange={setDistrict} value={district} sx={{ width: '100%', mt: 1 }} />
        <RegionAutocomplete
          options={subDistricts}
          label="Sub District"
          onChange={setSubDistrict}
          value={subDistrict}
          sx={{ width: '100%', mt: 1 }}
        />
      </Box>
      <Box sx={{ width: '100%' }}>
        <CreateAoiDialog handleCreate={handleCreate} />
      </Box>
    </Box>
  )
}

const LeftControl = ({ setControlVisible, controlVisible, toggleControlVisibility }) => {
  const [geometry, setGeometry] = React.useState(null)
  const theme = useTheme()
  const { triggerRefetch } = useAOIContext()
  const notify = useNotification()

  const updateGeometry = (newGeometry) => {
    setGeometry(newGeometry)
    MapModule.viewGeoJson(newGeometry)
  }

  const reset = () => {
    setGeometry(null)
    MapModule.viewGeoJson(null)
  }

  const handleCreate = async (name) => {
    try {
      const aoi = {
        name,
        geometry: {
          features: [{ geometry: JSON.parse(geometry) }]
        },
        is_group: false
      }

      const res = await createAoi(aoi)
      notify({ type: 'success', message: 'Created AOI successfully' })
      setControlVisible(false)
      triggerRefetch(res.id)
    } catch (error) {
      notify({ type: 'error', message: 'Failed to create AOI' })
    }
  }

  return (
    <div style={{ position: 'absolute', height: '100%', top: 0, left: 0, zIndex: 2, display: 'flex', flexDirection: 'row' }}>
      <Slide direction="right" in={controlVisible} mountOnEnter unmountOnExit>
        <Box
          sx={{
            width: CONTROL_WIDTH,
            height: '100%',
            backgroundColor: theme.palette.secondary.main,
            boxShadow: '5px 0 5px -5px rgba(0, 0, 0, 0.5);'
          }}
        >
          <Toolbar variant="dense">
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
              AOI Region Boundaries
            </Typography>
          </Toolbar>
          <LeftControlContent updateGeometry={updateGeometry} handleCreate={handleCreate} />
        </Box>
      </Slide>
    </div>
  )
}

export default LeftControl
