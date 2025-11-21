import React from 'react'
import { Box, TextField, Grid } from '@mui/material'
import { Controller } from 'react-hook-form'
import PropTypes from 'prop-types'
import BorderedSection from 'components/bordered-section'

export default function IDSection({ control }) {
  return (
    <BorderedSection title="Extent" sx={{ mb: 2 }}>
      <Box mb={2}>
        <Grid container spacing={2}>
          {/* Spatial BBox */}
          <Grid item xs={3}>
            <Controller
              name="collection.extent.spatial.bbox[0][0]"
              control={control}
              rules={{
                required: 'Min Longitude is required',
                validate: {
                  min: (value) => value >= -180 || 'Min Longitude must be at least -180',
                  max: (value) => value <= 180 || 'Min Longitude must be at most 180'
                }
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Min Longitude"
                  fullWidth
                  variant="filled"
                  inputProps={{ min: -180, max: 180 }}
                  error={!!error}
                  helperText={error ? error.message : ''}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              )}
            />
          </Grid>
          <Grid item xs={3}>
            <Controller
              name="collection.extent.spatial.bbox[0][1]"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Min Latitude"
                  fullWidth
                  variant="filled"
                  inputProps={{ min: -90, max: 90 }}
                  error={!!error}
                  helperText={error ? error.message : ''}
                  onChange={(e) => {
                    if (parseFloat(e.target.value) > -180) field.onChange(parseFloat(e.target.value))
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={3}>
            <Controller
              name="collection.extent.spatial.bbox[0][2]"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Max Longitude"
                  fullWidth
                  variant="filled"
                  inputProps={{ min: -180, max: 180 }}
                  error={!!error}
                  helperText={error ? error.message : ''}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              )}
            />
          </Grid>
          <Grid item xs={3}>
            <Controller
              name="collection.extent.spatial.bbox[0][3]"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Max Latitude"
                  fullWidth
                  variant="filled"
                  inputProps={{ min: -90, max: 90 }}
                  error={!!error}
                  helperText={error ? error.message : ''}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              )}
            />
          </Grid>

          {/* Temporal Interval */}
          <Grid item xs={6}>
            <Controller
              name="collection.extent.temporal.interval[0][0]"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Start Time"
                  fullWidth
                  variant="filled"
                  type="datetime-local"
                  InputLabelProps={{
                    shrink: true
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={6}>
            <Controller
              name="collection.extent.temporal.interval[0][1]"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="End Time"
                  fullWidth
                  variant="filled"
                  type="datetime-local"
                  InputLabelProps={{
                    shrink: true
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      </Box>
    </BorderedSection>
  )
}

IDSection.propTypes = {
  control: PropTypes.object.isRequired
}
