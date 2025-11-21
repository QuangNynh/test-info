import React from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { Autocomplete, TextField, Chip, Box } from '@mui/material'
import PropTypes from 'prop-types'

export default function KeywordsSection({ control }) {
  const value = useWatch({ control, name: 'collection.keywords', defaultValue: [] })
  return (
    <Box mb={2}>
      <Controller
        name="collection.keywords"
        control={control}
        render={({ field }) => (
          <Autocomplete
            {...field}
            multiple
            freeSolo
            options={[]}
            value={value}
            onChange={(_, newValue) => field.onChange(newValue)}
            renderTags={(value) => value.map((val, index) => <Chip size="small" key={index} label={val} />)}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="filled"
                label="Keywords"
                placeholder="List of keywords describing the Collection. Press Enter to add keyword."
              />
            )}
          />
        )}
      />
    </Box>
  )
}

KeywordsSection.propTypes = {
  control: PropTypes.object.isRequired
}
