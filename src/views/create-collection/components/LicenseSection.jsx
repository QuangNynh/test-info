import { Box, TextField } from '@mui/material'

import { Controller } from 'react-hook-form'
import PropTypes from 'prop-types'
import React from 'react'

export default function LicenseSection({ control }) {
  return (
    <Box mb={2}>
      <Controller
        name="collection.license"
        control={control}
        rules={{ required: 'License is required' }}
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="License"
            fullWidth
            variant="filled"
            placeholder="License(s) of the data collection as SPDX License identifier, SPDX License expression, or other."
            error={!!error}
            helperText={error ? error.message : ''}
          />
        )}
      />
    </Box>
  )
}

LicenseSection.propTypes = {
  control: PropTypes.object.isRequired
}
