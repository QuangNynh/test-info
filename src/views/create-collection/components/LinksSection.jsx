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

export default function LinksSection({ control }) {
  const { append, remove } = useFieldArray({
    control,
    name: 'collection.links'
  })

  const links = useWatch({
    control,
    name: 'collection.links',
    defaultValue: []
  })

  const linkNames = links.map((link, index) => ({
    rel: link.rel || `Link ${index + 1}`
  }))

  const handleAddLink = () => {
    append({ rel: '', title: '', href: '', type: '' })
  }

  return (
    <Box mb={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <Controller
          name="collection.links"
          control={control}
          defaultValue={[]}
          render={({ field }) => (
            <Autocomplete
              {...field}
              multiple
              readOnly
              options={[]}
              value={linkNames}
              fullWidth
              disableClearable={true}
              renderTags={(value) =>
                value.map((option, index) => <Chip size="small" key={index} label={option.rel || `Link ${index + 1}`} />)
              }
              renderInput={(params) => (
                <TextField {...params} variant="filled" label="Links" placeholder="A list of references to other documents." />
              )}
              sx={{ mb: 2 }}
            />
          )}
        />
        <IconButton sx={{ mb: 2, mr: 1 }} onClick={handleAddLink} color="primary">
          <IconPlus size={16}></IconPlus>
        </IconButton>
      </Box>
      <Box mb={2} sx={{ ml: 3 }}>
        {links.map((item, index) => (
          <Accordion key={index}>
            <AccordionSummary
              expandIcon={<IconCaretDown />}
              aria-controls={`panel${index}-content`}
              id={`panel${index}-header`}
              sx={{ backgroundColor: '#f0f0f0' }}
            >
              <Typography variant="body1">{item.rel || 'Unnamed link'}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ display: 'flex' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Controller
                      name={`collection.links[${index}].rel`}
                      control={control}
                      rules={{ required: 'Relationship name is requried' }}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          label="Rel"
                          fullWidth
                          value={item.rel}
                          placeholder="Relationship between the current document and the linked document."
                          variant="filled"
                          error={!!fieldState.error}
                          helperText={fieldState.error ? fieldState.error.message : ''}
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.links[${index}].title`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={item.title}
                          placeholder="A human readable title to be used in rendered displays of the link."
                          label="Title"
                          fullWidth
                          variant="filled"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.links[${index}].href`}
                      control={control}
                      rules={{
                        required: 'Href is required',
                        pattern: {
                          value: /^https?:\/\/.*/,
                          message: 'Href must be a valid URL'
                        }
                      }}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          value={item.href}
                          placeholder="The actual link in the format of an URL."
                          label="Href"
                          fullWidth
                          variant="filled"
                          error={!!fieldState.error}
                          helperText={fieldState.error ? fieldState.error.message : ''}
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.links[${index}].type`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          value={item.type}
                          placeholder="Media type of the referenced entity"
                          label="Type"
                          fullWidth
                          variant="filled"
                        />
                      )}
                    />
                  </Grid>
                </Grid>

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

LinksSection.propTypes = {
  control: PropTypes.object.isRequired
}
