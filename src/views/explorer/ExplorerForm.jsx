import {
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select
} from '@mui/material'
import { MapModule, MapModuleEvents } from 'modules/MapModule'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import Autocomplete from '@mui/material/Autocomplete'
import BorderedSection from 'components/bordered-section'
import Box from '@mui/material/Box'
import { DatePicker } from '@mui/x-date-pickers'
import { LoadingButton } from '@mui/lab'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { Polygon } from 'ol/geom'
import PropTypes from 'prop-types'
import SearchIcon from '@mui/icons-material/SearchOutlined'
import Slider from '@mui/material/Slider'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { discovery } from 'api/discovery'
import { getArea } from 'ol/sphere'
import { getStacCollections } from 'api/collections'
import { useNotification } from 'hooks/useNotification'

// Collection Autocomplete
const CollectionAutocomplete = ({ value, onChange, collections = [] }) => {
  return (
    <Autocomplete
      multiple
      options={collections}
      getOptionLabel={(option) => option.title}
      value={collections?.filter((collection) => value.includes(collection.id)) || []}
      onChange={(event, newValue) => {
        onChange(newValue.map((item) => item.id))
      }}
      renderInput={(params) => <TextField {...params} label="Collection" placeholder="Select collections" />}
    />
  )
}

CollectionAutocomplete.propTypes = {
  value: PropTypes.any,
  onChange: PropTypes.func
}

// Range Input
const RangeInput = ({ value, onChange }) => {
  function handleIntervalChange(newInterval) {
    onChange({ ...value, interval: newInterval, time_ranges: value.time_ranges.map((t) => [t[0], t[1]]) })
  }

  function handleStartDateChange(newStartDate) {
    const endDate = value.time_ranges[0][1]
    const startDate = newStartDate.startOf('day').toISOString()

    onChange({ ...value, time_ranges: [[startDate, endDate]] })
  }

  function handleEndDateChange(newEndDate) {
    const startDate = value.time_ranges[0][0]
    const endDate = newEndDate.endOf('day').toISOString()

    onChange({ ...value, time_ranges: [[startDate, endDate]] })
  }

  return (
    <>
      {/* Interval */}
      <FormControl fullWidth sx={{ mt: 2 }}>
        <InputLabel id="toi-interval-type">Interval</InputLabel>
        <Select labelId="toi-interval-type" value={value.interval} label="Interval" onChange={(e) => handleIntervalChange(e.target.value)}>
          <MenuItem value={'MONTHLY'}>Monthly</MenuItem>
          <MenuItem value={'QUARTERLY'}>Quarterly</MenuItem>
          <MenuItem value={'HALF_YEARLY'}>Half Yearly</MenuItem>
          <MenuItem value={'YEARLY'}>Yearly</MenuItem>
        </Select>
      </FormControl>

      {/* Time Range */}
      <Box sx={{ mt: 2, display: 'flex', gap: 2, flexDirection: 'column' }}>
        <DatePicker
          value={dayjs(value.time_ranges[0][0])}
          label="Start Date"
          onChange={(date) => handleStartDateChange(date)}
          views={['year', 'month', 'day']}
        />
        <DatePicker
          value={dayjs(value.time_ranges[0][1])}
          label="End Date"
          onChange={(date) => handleEndDateChange(date)}
          views={['year', 'month', 'day']}
        />
      </Box>
    </>
  )
}

RangeInput.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}

// Season Input
const SeasonInput = ({ value, onChange }) => {
  const season = seasonFromTimeOfInterest(value)

  // Options
  const days = useRef(Array.from({ length: 31 }, (_, i) => i + 1))
  const months = useRef([
    { value: 1, name: 'Jan' },
    { value: 2, name: 'Feb' },
    { value: 3, name: 'Mar' },
    { value: 4, name: 'Apr' },
    { value: 5, name: 'May' },
    { value: 6, name: 'Jun' },
    { value: 7, name: 'Jul' },
    { value: 8, name: 'Aug' },
    { value: 9, name: 'Sep' },
    { value: 10, name: 'Oct' },
    { value: 11, name: 'Nov' },
    { value: 12, name: 'Dec' }
  ])
  const allYears = useRef(Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i))

  function seasonFromTimeOfInterest(timeOfInterest) {
    return {
      fromDay: new Date(timeOfInterest.time_ranges[0][0]).getDate(),
      fromMonth: new Date(timeOfInterest.time_ranges[0][0]).getMonth() + 1,
      toDay: new Date(timeOfInterest.time_ranges[0][1]).getDate(),
      toMonth: new Date(timeOfInterest.time_ranges[0][1]).getMonth() + 1,
      years: timeOfInterest.time_ranges.map((timeRange) => new Date(timeRange[0]).getFullYear())
    }
  }

  function timeOfInterestFromSeason(season) {
    return {
      ...value,
      time_ranges: season.years.map((year) => [
        dayjs(new Date(year, season.fromMonth - 1, season.fromDay))
          .startOf('day')
          .toISOString(),
        dayjs(new Date(year, season.toMonth - 1, season.toDay))
          .endOf('day')
          .toISOString()
      ])
    }
  }

  function handleSeasonChange(seasonData) {
    onChange(timeOfInterestFromSeason(seasonData))
  }

  return (
    <>
      {/* From Date */}
      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
        <Typography sx={{ mr: 1, width: '36px' }}>From</Typography>
        <Select
          sx={{ flex: 1, minWidth: 0 }}
          label="Day"
          value={season.fromDay}
          onChange={(event) => handleSeasonChange({ ...season, fromDay: Number(event.target.value), years: [...season.years] })}
        >
          {days.current.map((day) => (
            <MenuItem key={day} value={day}>
              {day}
            </MenuItem>
          ))}
        </Select>

        <Select
          sx={{ flex: 2, minWidth: 0 }}
          label="Month"
          value={season.fromMonth}
          onChange={(event) => handleSeasonChange({ ...season, fromMonth: Number(event.target.value), years: [...season.years] })}
        >
          {months.current.map((month) => (
            <MenuItem key={month.value} value={month.value}>
              {month.name}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* To Date */}
      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
        <Typography sx={{ mr: 1, width: '36px' }}>To</Typography>
        <Select
          sx={{ flex: 1, minWidth: 0 }}
          label="Day"
          value={season.toDay}
          onChange={(event) => handleSeasonChange({ ...season, toDay: Number(event.target.value), years: [...season.years] })}
        >
          {days.current.map((day) => (
            <MenuItem key={day} value={day}>
              {day}
            </MenuItem>
          ))}
        </Select>

        <Select
          sx={{ flex: 2, minWidth: 0 }}
          label="Month"
          value={season.toMonth}
          onChange={(event) => handleSeasonChange({ ...season, toMonth: Number(event.target.value), years: [...season.years] })}
        >
          {months.current.map((month) => (
            <MenuItem key={month.value} value={month.value}>
              {month.name}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* Years */}
      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
        <Typography sx={{ flex: 'none', mr: 1, width: '36px' }}>Years</Typography>
        <Autocomplete
          multiple
          freeSolo
          sx={{ flex: 1, minWidth: 0 }}
          options={allYears.current}
          value={season.years}
          getOptionLabel={(year) => String(year)}
          renderTags={(value, getTagProps) =>
            // eslint-disable-next-line react/prop-types
            value.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index })
              return <Chip variant="outlined" label={option} key={key} {...tagProps} />
            })
          }
          renderInput={(params) => <TextField {...params} placeholder="Input or Select Years" />}
          onChange={(event, newYears) => handleSeasonChange({ ...season, years: newYears.map((year) => Number(year)) })}
        />
      </Box>
    </>
  )
}

SeasonInput.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}

// Time of Interest Form
const TimeOfInterestForm = ({ value, onChange }) => {
  function handleTypeChange(newType) {
    const defaultTypes = {
      RANGE: {
        toi_type: 'RANGE',
        interval: 'MONTHLY',
        time_ranges: [[dayjs().subtract(1, 'month').startOf('day').toISOString(), dayjs().endOf('day').toISOString()]]
      },
      SEASON: {
        toi_type: 'SEASON',
        interval: 'SEASONAL',
        time_ranges: [[dayjs().subtract(1, 'month').startOf('day').toISOString(), dayjs().endOf('day').toISOString()]]
      }
    }

    onChange(defaultTypes[newType])
  }

  return (
    <>
      {/* Type */}
      <FormControl>
        <FormLabel id="toi-type-label">Type</FormLabel>
        <RadioGroup
          row
          aria-labelledby="toi-type-label"
          defaultValue="RANGE"
          name="radio-buttons-group"
          onChange={(_e, value) => handleTypeChange(value)}
        >
          <FormControlLabel value="RANGE" control={<Radio />} label="Range" />
          <FormControlLabel value="SEASON" control={<Radio />} label="Season" />
        </RadioGroup>
      </FormControl>

      {/* Range */}
      {value.toi_type === 'RANGE' && <RangeInput value={value} onChange={onChange} />}

      {/* Season */}
      {value.toi_type === 'SEASON' && <SeasonInput value={value} onChange={onChange} />}
    </>
  )
}

TimeOfInterestForm.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}

// Area of Interest Form
const AreaOfInterestForm = ({ value, onChange }) => {
  const handleGeometryChanged = useCallback(
    (mapModuleEvent) => {
      onChange(mapModuleEvent.data)
    },
    [onChange]
  )

  useEffect(() => {
    MapModule.bus.on(MapModuleEvents.CURRENT_AOI_CHANGED, handleGeometryChanged)

    return () => {
      MapModule.bus.un(MapModuleEvents.CURRENT_AOI_CHANGED, handleGeometryChanged)
    }
  }, [handleGeometryChanged])

  // Create openlayer polygon and get area
  const areaText = useMemo(() => {
    if (!value) return 0

    let area

    if (value.type === 'Polygon') {
      area = getArea(new Polygon(value.coordinates), {
        projection: 'EPSG:4326'
      })
    }

    if (value.type === 'MultiPolygon') {
      area = value.coordinates.reduce((acc, coordinates) => {
        const polygon = new Polygon(coordinates)
        return acc + getArea(polygon, { projection: 'EPSG:4326' })
      }, 0)
    }
    let output
    if (area > 10000) {
      output = (Math.round((area / 1000000) * 100) / 100).toLocaleString() + ' km\xB2'
    } else {
      output = (Math.round(area * 100) / 100).toLocaleString() + ' m\xB2'
    }

    return output
  }, [value])

  return (
    <Box>
      {value && value.type === 'Polygon' && (
        <Typography sx={{ textAlign: 'center' }}>
          {value.type} ({value.coordinates[0].length} points) - {areaText}
        </Typography>
      )}

      {value && value.type === 'MultiPolygon' && (
        <>
          <Typography sx={{ textAlign: 'center' }}>
            {value.type} ({value.coordinates.length} polygons) - {areaText}
          </Typography>
        </>
      )}

      {!value && <Typography sx={{ textAlign: 'center', color: 'red' }}>No area of interest selected</Typography>}
    </Box>
  )
}

AreaOfInterestForm.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}

// Metadata Input
const MetadataSlider = ({ param, onParamChange }) => {
  const handleSliderChange = (event, newValue) => {
    onParamChange({ ...param, value: newValue })
  }

  return (
    <Box>
      <Typography id="metadata-slider-label" gutterBottom>
        {param.title}
      </Typography>
      <Slider
        valueLabelDisplay="auto"
        min={param.min}
        max={param.max}
        step={(param.max - param.min) / 100}
        value={param.value}
        onChange={handleSliderChange}
        aria-labelledby="metadata-slider-label"
      />
    </Box>
  )
}

MetadataSlider.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

const MetadataSelect = ({ param, onParamChange }) => {
  function handleChange(event) {
    switch (param.type) {
      case 'STRING':
        onParamChange({ ...param, value: event.target.value })
        break

      case 'BOOLEAN':
        onParamChange({ ...param, value: event.target.value === 'true' })
        break

      case 'INTEGER':
      case 'FLOAT':
        onParamChange({ ...param, value: Number(event.target.value) })
        break

      case 'DATETIME':
        onParamChange({ ...param, value: event.target.value })
        break
    }
  }

  function getMenuItemValue(option) {
    if (option == null) return <em>None</em>

    switch (param.type) {
      case 'STRING':
        return option
      case 'BOOLEAN':
        return option === 'true' ? 'Yes' : 'No'
      case 'INTEGER':
      case 'FLOAT':
        return Number(option)
      case 'DATETIME':
        return new Date(option).toLocaleString()
    }
  }

  return (
    <FormControl fullWidth>
      <InputLabel id="metadata-select-label">{param.title}</InputLabel>

      <Select clear labelId="metadata-select-label" value={param.value} label={param.title} onChange={handleChange}>
        {param.options.map((option) => (
          <MenuItem key={option} value={option}>
            {getMenuItemValue(option)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}

MetadataSelect.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

const MetadataTextInput = ({ param, onParamChange }) => {
  function handleChange(event) {
    onParamChange({ ...param, value: event.target.value })
  }

  const inputProps = typeof param.min === 'number' && typeof param.max === 'number' ? { min: param.min, max: param.max } : {}

  return (
    <TextField
      label={param.title}
      value={param.value}
      variant="outlined"
      onChange={handleChange}
      InputProps={{
        inputProps
      }}
    />
  )
}

MetadataTextInput.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

const MetadataNumberInput = ({ param, onParamChange }) => {
  function handleChange(event) {
    onParamChange({ ...param, value: Number(event.target.value) })
  }

  const inputProps = typeof param.min === 'number' && typeof param.max === 'number' ? { min: param.min, max: param.max } : {}

  return (
    <TextField
      label={param.title}
      value={param.value}
      type="number"
      variant="outlined"
      onChange={handleChange}
      InputProps={{
        inputProps
      }}
    />
  )
}

MetadataNumberInput.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

const MetadataCheckbox = ({ param, onParamChange }) => {
  function handleChange(event) {
    onParamChange({ ...param, value: event.target.checked })
  }

  return (
    <FormControlLabel
      sx={{ margin: 0 }}
      control={<Checkbox checked={param.value} edge="start" disableRipple inputProps={{ 'aria-label': 'controlled' }} />}
      label={param.title}
      onChange={handleChange}
    />
  )
}

MetadataCheckbox.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

const MetadataDatePicker = ({ param, onParamChange }) => {
  function handleChange(date) {
    onParamChange({ ...param, value: date.toISOString() })
  }

  return (
    <DatePicker
      minDate={param.min && dayjs(param.min)}
      maxDate={param.max && dayjs(param.max)}
      value={dayjs(param.value)}
      label={param.title}
      onChange={handleChange}
      views={['year', 'month', 'day']}
    />
  )
}

MetadataDatePicker.propTypes = {
  param: PropTypes.object,
  onParamChange: PropTypes.func
}

// Data Source Metadata
const DataSourceMetadata = ({ value, onChange }) => {
  if (!value) return null

  function getInputType(param) {
    if (param.options) {
      return 'select'
    } else {
      if (param.type === 'STRING') {
        return 'text-input'
      } else if (param.type === 'BOOLEAN') {
        return 'checkbox'
      } else if (param.type === 'INTEGER' || param.type === 'FLOAT') {
        if (typeof param.min === 'number' && typeof param.max === 'number') {
          return 'slider'
        } else {
          return 'number-input'
        }
      } else if (param.type === 'DATETIME') {
        return 'date-input'
      }
    }

    throw new Error('Unsupported input type')
  }

  function handleParamChange(param) {
    onChange({ ...value, parameters: value.parameters.map((p) => (p.name === param.name ? { ...param } : { ...p })) })
  }

  function getInput(param) {
    switch (getInputType(param)) {
      case 'select':
        return <MetadataSelect param={param} onParamChange={handleParamChange} />

      case 'text-input':
        return <MetadataTextInput param={param} onParamChange={handleParamChange} />

      case 'number-input':
        return <MetadataNumberInput param={param} onParamChange={handleParamChange} />

      case 'date-input':
        return <MetadataDatePicker param={param} onParamChange={handleParamChange} />

      case 'slider':
        return <MetadataSlider param={param} onParamChange={handleParamChange} />

      case 'checkbox':
        return <MetadataCheckbox param={param} onParamChange={handleParamChange} />

      default:
        throw new Error('Unsupported input type')
    }
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1">Filter Parameters</Typography>

      {value.parameters.map((param) => (
        <Box key={param.name} sx={{ mt: 2, pl: 2 }}>
          {getInput(param)}
        </Box>
      ))}
    </Box>
  )
}

DataSourceMetadata.propTypes = {
  value: PropTypes.object,
  onChange: PropTypes.func
}

const ResolutionSlider = ({ value, onChange }) => {
  const handleChange = (event, newValue) => {
    onChange(newValue)
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Typography variant="subtitle1" sx={{ width: '20px' }}>
        {value[0]}
      </Typography>
      <Slider value={value} onChange={handleChange} valueLabelDisplay="off" step={1} min={0} max={30} sx={{ flex: 1 }} />
      <Typography variant="subtitle1" sx={{ width: '20px' }}>
        {value[1]}
      </Typography>
    </Box>
  )
}

ResolutionSlider.propTypes = {
  value: PropTypes.array,
  onChange: PropTypes.func
}

// Discovery Form
const DiscoveryForm = ({ onSubmit }) => {
  const [collection, setCollection] = useState([])
  const [collections, setCollections] = useState([])
  const [resolution, setResolution] = useState([0, 30])
  // const [datasourceMetadata, setDatasourceMetadata] = useState(null)

  const [timeOfInterest, setTimeOfInterest] = useState({
    toi_type: 'RANGE',
    interval: 'MONTHLY',
    time_ranges: [[dayjs().subtract(12, 'month').startOf('day').toISOString(), dayjs().endOf('day').toISOString()]]
  })

  const [areaOfInterest, setAreaOfInterest] = useState(null)

  const [searching, setSearching] = useState(false)

  const notify = useNotification()

  const isSearchAvailable = !!areaOfInterest

  async function handleSubmit() {
    try {
      setSearching(true)
      const res = await discovery({
        collection_id: collection.length > 0 ? collection.join(',') : collections.map((col) => col.id).join(','),
        datasource_id: undefined,
        datasource_metadata: {},
        time_of_interest: timeOfInterest,
        area_of_interest: areaOfInterest
      })

      res.item_tree.temporal_groups.forEach((gr) => {
        gr.spatial_groups.forEach((sg, idx) => {
          sg.name = `Area ${idx + 1}`
        })
      })

      if (Object.keys(res.items).length === 0) {
        notify({ type: 'info', message: 'No data found' })
        return
      }

      onSubmit({
        ...res,
        datasource_id: collection.id,
        timeline_type: timeOfInterest.interval
      })
    } catch (error) {
      console.error(error)
      notify({ type: 'error', message: 'Failed to search' })
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    async function fetchData() {
      const data = await getStacCollections()
      setCollections(data.collections)
    }

    fetchData()

    return () => {
      setCollections([])
    }
  }, [])

  return (
    <PerfectScrollbar sx={{ height: '100%' }}>
      <BorderedSection title="Collection" sx={{ mt: 2 }}>
        <CollectionAutocomplete value={collection} onChange={(value) => setCollection(value)} collections={collections} />

        {/* {loadingDatasourceMetadata && (
          <Box sx={{ textAlign: 'center', my: 2 }}>
            <CircularProgress />
          </Box>
        )}

        <DataSourceMetadata value={datasourceMetadata} onChange={setDatasourceMetadata} /> */}
      </BorderedSection>

      <BorderedSection title="Time of Interest" sx={{ mt: 4 }}>
        <TimeOfInterestForm value={timeOfInterest} onChange={setTimeOfInterest} />
      </BorderedSection>

      <BorderedSection title="Resolution (m)" sx={{ mt: 4 }}>
        <ResolutionSlider value={resolution} onChange={setResolution} />
      </BorderedSection>

      <BorderedSection title="Area of Interest" sx={{ mt: 4 }}>
        <AreaOfInterestForm value={areaOfInterest} onChange={setAreaOfInterest} />
      </BorderedSection>

      <LoadingButton
        sx={{ mt: 4, width: '100%' }}
        startIcon={<SearchIcon />}
        variant="contained"
        disabled={!isSearchAvailable}
        loading={searching}
        onClick={handleSubmit}
      >
        Search
      </LoadingButton>
    </PerfectScrollbar>
  )
}

DiscoveryForm.propTypes = {
  onSubmit: PropTypes.func
}

export default DiscoveryForm
