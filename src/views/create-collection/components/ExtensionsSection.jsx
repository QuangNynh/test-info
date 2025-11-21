import { Autocomplete, Box, Chip, TextField } from '@mui/material'
import { Controller, useWatch } from 'react-hook-form'

import PropTypes from 'prop-types'
import React from 'react'
import { stacExtensions } from '../constants'

export default function ExtensionsSection({ control }) {
  const value = useWatch({ control, name: 'collection.stac_extensions', defaultValue: [] })
  return (
    <Box mb={2}>
      <Controller
        name="collection.stac_extensions"
        control={control}
        render={({ field }) => (
          <Autocomplete
            {...field}
            multiple
            options={stacExtensions}
            value={value}
            onChange={(_, newValue) => field.onChange(newValue)}
            renderTags={(value) =>
              value.map((val, index) => (
                <Chip size="small" key={index} label={val.startsWith('https://stac-extensions.github.io/') ? val.split('/')[3] : null} />
              ))
            }
            getOptionLabel={(url) => (url.startsWith('https://stac-extensions.github.io/') ? url.split('/')[3] : null)}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="filled"
                label="Extensions"
                placeholder="List of keywords describing the Collection. Press Enter to add keyword."
              />
            )}
          />
        )}
      />
    </Box>
  )
}

ExtensionsSection.propTypes = {
  control: PropTypes.object.isRequired
}
