import React from 'react'
import { Box, TextField } from '@mui/material'
import { Controller } from 'react-hook-form'
import PropTypes from 'prop-types'

export default function TitleSection({ control }) {
  return (
    <Box mb={2}>
      <Controller
        name="collection.title"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            placeholder="A short descriptive one-line title for the Collection."
            label="Title"
            fullWidth
            variant="filled"
          />
        )}
      />
    </Box>
  )
}

TitleSection.propTypes = {
  control: PropTypes.object.isRequired
}
