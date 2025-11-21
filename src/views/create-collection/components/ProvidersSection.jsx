import React from 'react'

import PropTypes from 'prop-types'
import { Controller, useFieldArray, useWatch } from 'react-hook-form'

import { IconPlus, IconCaretDown, IconTrash } from '@tabler/icons-react'
import {
  Autocomplete,
  Box,
  Chip,
  Grid,
  IconButton,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography
} from '@mui/material'

const roleOptions = ['licensor', 'producer', 'processor', 'host']

export default function ProvidersSection({ control }) {
  const { append, remove } = useFieldArray({
    control,
    name: 'collection.providers'
  })

  const providers = useWatch({
    control,
    name: 'collection.providers',
    defaultValue: []
  })

  const providerNames = providers.map((provider) => ({
    name: provider.name || 'Unnamed Provider'
  }))

  const handleAddProvider = () => {
    append({ name: '', description: '', roles: [], url: '' })
  }

  return (
    <Box mb={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <Controller
          name="collection.providers"
          control={control}
          defaultValue={[]}
          render={({ field }) => (
            <Autocomplete
              {...field}
              multiple
              readOnly
              options={[]}
              value={providerNames}
              fullWidth
              disableClearable={true}
              renderTags={(value) =>
                value.map((option, index) => <Chip size="small" key={index} label={option.name || `Provider ${index + 1}`} />)
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="filled"
                  label="Providers"
                  placeholder="A list of providers, including all organizations that capture, process, or host the data."
                />
              )}
              sx={{ mb: 2 }}
            />
          )}
        />
        <IconButton sx={{ mb: 2, mr: 1 }} onClick={handleAddProvider} color="primary">
          <IconPlus size={16}></IconPlus>
        </IconButton>
      </Box>
      <Box mb={2} sx={{ ml: 3 }}>
        {providers.map((item, index) => (
          <Accordion key={index}>
            <AccordionSummary expandIcon={<IconCaretDown />} aria-controls={`panel${index}-content`} id={`panel${index}-header`}>
              <Typography variant="body1">{item.name || `Provider ${index + 1}`}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ display: 'flex' }}>
                <Grid container spacing={2}>
                  {/* Provider Name */}
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`collection.providers[${index}].name`}
                      control={control}
                      rules={{ required: 'Provider name is required' }}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          value={item.name}
                          label="Provider Name"
                          fullWidth
                          variant="filled"
                          error={!!fieldState.error}
                          helperText={fieldState.error ? fieldState.error.message : ''}
                        />
                      )}
                    />
                  </Grid>

                  {/* Provider Description */}
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`collection.providers[${index}].description`}
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} value={item.description} label="Description" fullWidth variant="filled" />
                      )}
                    />
                  </Grid>

                  {/* Provider Roles */}
                  <Grid item xs={12}>
                    <Controller
                      name={`collection.providers[${index}].roles`}
                      control={control}
                      render={({ field }) => (
                        <Autocomplete
                          {...field}
                          multiple
                          freeSolo
                          options={roleOptions}
                          value={item.roles}
                          onChange={(_, newValue) => field.onChange(newValue)}
                          renderTags={(value) => value.map((option, idx) => <Chip key={idx} label={option} size="small" />)}
                          renderInput={(params) => <TextField {...params} label="Roles" variant="filled" />}
                        />
                      )}
                    />
                  </Grid>

                  {/* Provider URL */}
                  <Grid item xs={12}>
                    <Controller
                      name={`collection.providers[${index}].url`}
                      control={control}
                      render={({ field }) => <TextField {...field} value={item.url} label="URL" fullWidth variant="filled" />}
                    />
                  </Grid>
                </Grid>

                {/* Delete Provider Button */}
                <Box mt={2} ml={2} display="flex" justifyContent="center" alignItems="center">
                  <IconButton onClick={() => remove(index)} color="error">
                    <IconTrash size="16" />
                  </IconButton>
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Box>
  )
}

ProvidersSection.propTypes = {
  control: PropTypes.object.isRequired
}
