import React, { useEffect, useState } from 'react'

import PropTypes from 'prop-types'
import { Controller, useWatch } from 'react-hook-form'

import { getGraphs } from 'api/graphs'
import { useLoading } from 'hooks/useLoading'
import { getStorages } from 'api/cloud_storages'
import { IconSettings } from '@tabler/icons-react'
import {
  Autocomplete,
  Box,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  IconButton,
  Popper,
  Paper,
  Fade,
  Divider
} from '@mui/material'
import { useNotification } from 'hooks/useNotification'

const MetaSection = ({ control, setValue }) => {
  const ingest = useWatch({
    control,
    name: 'ingest',
    defaultValue: []
  })

  const [anchorEl, setAnchorEl] = useState(null)
  const [graph, setGraph] = useState('')
  const [graphs, setGraphs] = useState([])
  const [storages, setStorages] = useState([])
  const { startLoading, stopLoading } = useLoading()
  const notify = useNotification()

  const handleAddIngest = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget)
  }

  const handleChangeGraph = async (event) => {
    setGraph(event.target.value)
    const graph = graphs.find((g) => g.template_name === event.target.value)
    setValue('ingest', graph)
    setGraph('')
    setAnchorEl(null)
  }

  async function fetchData() {
    try {
      startLoading('fetchingGraphs')
      const res = await getGraphs({ tags: 'ingest' })
      res.forEach((graph) => {
        delete graph.id
      })
      setGraphs(res)

      const res2 = await getStorages()
      setStorages(res2)
    } catch (error) {
      notify({ type: 'error', message: 'Failed to get data' })
    } finally {
      stopLoading('fetchingGraphs')
    }
  }

  function getParameterField(parameter, index) {
    switch (parameter.type) {
      case 'date':
        return (
          <Grid item xs={12} key={index}>
            <Controller
              name={`ingest.parameters.[${index}].value`}
              control={control}
              render={({ field }) => (
                <TextField {...field} value={parameter.value} label={parameter.name} type="date" fullWidth variant="filled" />
              )}
            />
          </Grid>
        )

      case 'select':
        return (
          <Grid item xs={12} key={index}>
            <Controller
              name={`ingest.parameters.[${index}].value`}
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  options={parameter.options}
                  value={parameter.value}
                  onChange={(_, newValue) => field.onChange(newValue)}
                  renderTags={(value, getTagProps) =>
                    value.map((val, index) => <Chip size="small" key={index} label={val} {...getTagProps({ index })} />)
                  }
                  renderInput={(params) => <TextField {...params} variant="filled" label={parameter.name} />}
                />
              )}
            />
          </Grid>
        )

      case 'list':
        return (
          <Grid item xs={12} key={index}>
            <Controller
              name={`ingest.parameters.[${index}].value`}
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  multiple
                  freeSolo
                  options={[]}
                  value={parameter.value || []}
                  onChange={(_, newValue) => field.onChange(newValue)}
                  renderTags={(value) => value.map((option, idx) => <Chip key={idx} label={option} size="small" />)}
                  renderInput={(params) => <TextField {...params} variant="filled" label={parameter.name} />}
                />
              )}
            />
          </Grid>
        )

      case 's3_config':
        return (
          <Grid item xs={12} key={index}>
            <Controller
              name={`ingest.parameters.[${index}].look_up`}
              control={control}
              render={({ field }) => (
                <FormControl fullWidth variant="filled">
                  <InputLabel>{parameter.name}</InputLabel>
                  <Select {...field} value={parameter.look_up} onChange={(event) => field.onChange(event.target.value)} variant="filled">
                    {storages
                      .filter((storage) => !storage.tags.includes('system'))
                      .map((storage) => (
                        <MenuItem key={storage.id} value={storage.id}>
                          {storage.name}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>
        )

      default:
        return (
          <Grid item xs={12} key={index}>
            <Controller
              name={`ingest.parameters.[${index}].value`}
              control={control}
              render={({ field }) =>
                parameter.hidden ? (
                  <></>
                ) : (
                  <TextField {...field} value={parameter.value} label={parameter.name} fullWidth variant="filled" />
                )
              }
            />
          </Grid>
        )
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ flexGrow: 1 }}>
          <Divider textAlign="left">
            <Typography variant="h5">Ingest Information</Typography>
          </Divider>
        </Box>

        <IconButton sx={{ mx: 1 }} color="primary" onClick={handleAddIngest}>
          <IconSettings size={16}></IconSettings>
        </IconButton>
      </Box>
      <Popper open={Boolean(anchorEl)} anchorEl={anchorEl} transition placement="right-end">
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, width: '300px' }}>
              <FormControl variant="filled" fullWidth sx={{ mb: 2 }}>
                <InputLabel id="demo-simple-select-filled-label">Graph</InputLabel>
                <Select labelId="demo-simple-select-filled-label" id="demo-simple-select-filled" value={graph} onChange={handleChangeGraph}>
                  {graphs.map((graph) => (
                    <MenuItem key={graph.template_name} value={graph.template_name}>
                      {graph.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Paper>
          </Fade>
        )}
      </Popper>
      <Box sx={{ ml: 3, mt: 2 }}>
        <Grid container spacing={2}>
          {ingest.parameters && ingest.parameters.map((parameter, index) => getParameterField(parameter, index))}
        </Grid>
      </Box>
    </Box>
  )
}

MetaSection.propTypes = {
  control: PropTypes.object.isRequired,
  setValue: PropTypes.func.isRequired
}

export default MetaSection
