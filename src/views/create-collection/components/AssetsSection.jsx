import React, { useState } from 'react'
import PropTypes from 'prop-types'
import {
  Box,
  Autocomplete,
  Chip,
  TextField,
  IconButton,
  Popper,
  Fade,
  Paper,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
  Grid
} from '@mui/material'
import { IconPlus, IconCaretDown, IconTrash } from '@tabler/icons-react'
import { Controller, useWatch } from 'react-hook-form'

const roles = ['thumbnail', 'overview', 'data', 'metadata']

const AssetsSection = ({ control, setValue }) => {
  const assets = useWatch({
    control,
    name: 'collection.assets',
    defaultValue: {}
  })

  const [anchorEl, setAnchorEl] = useState(null)
  const [newAssetName, setNewAssetName] = useState('')

  const handleAddAssetClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget)
  }

  const handleAddAsset = () => {
    if (newAssetName && !assets[newAssetName]) {
      const updatedAssets = {
        ...assets,
        [newAssetName]: {
          href: '',
          title: '',
          description: '',
          type: '',
          roles: []
        }
      }
      setValue('collection.assets', updatedAssets)
    }
    setNewAssetName('')
    setAnchorEl(null)
  }

  const removeAsset = (assetName) => {
    const updatedAssets = { ...assets }
    delete updatedAssets[assetName]
    setValue('collection.assets', updatedAssets)
  }
  return (
    <Box mb="2">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <Controller
          name="collection.assets"
          control={control}
          defaultValue={[]}
          render={({ field }) => (
            <Autocomplete
              {...field}
              multiple
              readOnly
              options={[]}
              value={Object.keys(assets)}
              fullWidth
              disableClearable={true}
              renderTags={(value) => value.map((option, index) => <Chip size="small" key={index} label={option} />)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="filled"
                  label="Assets"
                  placeholder="Dictionary of asset objects that can be downloaded, each with a unique key."
                />
              )}
              sx={{ mb: 2 }}
            />
          )}
        />
        <IconButton sx={{ mb: 2, mr: 1 }} onClick={handleAddAssetClick} color="primary">
          <IconPlus size={16}></IconPlus>
        </IconButton>
      </Box>
      <Popper open={Boolean(anchorEl)} anchorEl={anchorEl} transition placement="right-end">
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                value={newAssetName}
                onChange={(e) => setNewAssetName(e.target.value)}
                placeholder="Enter asset name"
                variant="filled"
              />
              <IconButton onClick={handleAddAsset} color="primary">
                <IconPlus size={16} />
              </IconButton>
            </Paper>
          </Fade>
        )}
      </Popper>
      <Box mb={2} sx={{ ml: 3 }}>
        {Object.keys(assets).map((assetName, index) => (
          <Accordion key={index}>
            <AccordionSummary expandIcon={<IconCaretDown />} aria-controls={`panel${index}-content`} id={`panel${index}-header`}>
              <Typography variant="body1">{assetName}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ display: 'flex' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Controller
                      name={`collection.assets.${assetName}.href`}
                      control={control}
                      rules={{ required: 'Href is required' }}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          label="Href"
                          fullWidth
                          placeholder="URI to the asset object. Relative and absolute URI are both allowed"
                          variant="filled"
                          error={!!fieldState.error}
                          helperText={fieldState.error ? fieldState.error.message : ''}
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.assets.${assetName}.title`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          placeholder="The displayed title for clients and users."
                          label="Title"
                          fullWidth
                          variant="filled"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.assets.${assetName}.description`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          placeholder="A description of the Asset providing additional details, such as how it was processed or created."
                          label="Description"
                          fullWidth
                          variant="filled"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.assets.${assetName}.type`}
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} placeholder="Media type of the asset." label="Type" fullWidth variant="filled" />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name={`collection.assets.${assetName}.roles`}
                      control={control}
                      render={({ field }) => (
                        <Autocomplete
                          {...field}
                          multiple
                          freeSolo
                          options={roles}
                          value={assets[assetName].roles}
                          onChange={(_, newValue) => field.onChange(newValue)}
                          renderTags={(value) => value.map((option, idx) => <Chip key={idx} label={option} size="small" />)}
                          renderInput={(params) => (
                            <TextField {...params} label="Roles" variant="filled" placeholder="The semantic roles of the asset" />
                          )}
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Box mt={2} ml={2} display="flex" justifyContent="center" alignItems="center">
                  <IconButton onClick={() => removeAsset(assetName)} color="error">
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

AssetsSection.propTypes = {
  control: PropTypes.object.isRequired,
  setValue: PropTypes.func.isRequired
}

export default AssetsSection
