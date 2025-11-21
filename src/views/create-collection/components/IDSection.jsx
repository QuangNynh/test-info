import React from 'react'
import { Box, TextField } from '@mui/material'
import { Controller } from 'react-hook-form'
import PropTypes from 'prop-types'

export default function IDSection({ control }) {
  return (
    <Box mb={2}>
      <Controller
        name="collection.id"
        control={control}
        rules={{ required: 'Collection ID is required' }}
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Collection ID"
            placeholder="Identifier for the Collection that is unique across all collections in the root catalog."
            fullWidth
            variant="filled"
            error={!!error}
            helperText={error ? error.message : ''}
          />
        )}
      />
    </Box>
  )
}

IDSection.propTypes = {
  control: PropTypes.object.isRequired
}
