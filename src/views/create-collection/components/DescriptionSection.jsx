import React from 'react'
import { Box, TextField } from '@mui/material'
import { Controller } from 'react-hook-form'
import PropTypes from 'prop-types'

export default function DescriptionSection({ control }) {
  return (
    <React.Fragment>
      <Box mb={2}>
        <Controller
          name="collection.short_description"
          control={control}
          rules={{ required: 'Short description is required' }}
          render={({ field, fieldState: { error } }) => (
            <TextField
              {...field}
              label="Short Description"
              fullWidth
              variant="filled"
              placeholder="Short description to summarize the Collection."
              error={!!error}
              helperText={error ? error.message : ''}
            />
          )}
        />
      </Box>

      <Box mb={2}>
        <Controller
          name="collection.description"
          control={control}
          rules={{ required: 'Description is required' }}
          render={({ field, fieldState: { error } }) => (
            <TextField
              {...field}
              label="Description"
              multiline
              rows={5}
              fullWidth
              variant="filled"
              placeholder="Detailed multi-line description to fully explain the Collection."
              error={!!error}
              helperText={error ? error.message : ''}
            />
          )}
        />
      </Box>
    </React.Fragment>
  )
}

DescriptionSection.propTypes = {
  control: PropTypes.object.isRequired
}
