import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography
} from '@mui/material'

import FileBlankImage from 'assets/images/file-blank.png'
import PropTypes from 'prop-types'
import React from 'react'
import { getGraphs } from 'api/graphs'
import { getStorages } from 'api/cloud_storages'
import { getTemplates } from 'api/collections'

function ActionAreaCard({ thumbnail, name, body, onSelect }) {
  return (
    <Card sx={{ width: 200, height: '100%' }}>
      <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column' }} onClick={() => onSelect(body)}>
        <CardMedia component="img" height="140" image={thumbnail} alt="thumbnail" />
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography gutterBottom variant="h5" component="div">
            {name}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}

ActionAreaCard.propTypes = {
  id: PropTypes.string.isRequired,
  thumbnail: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  body: PropTypes.object.isRequired,
  onSelect: PropTypes.func.isRequired
}

const steps = ['Select a template', 'Configure collection', 'Configure ingest']

function TemplateSelectionDialog({ open, onClose, onSelectTemplate }) {
  const [templates, setTemplates] = React.useState([])
  const [activeStep, setActiveStep] = React.useState(0)
  const [selectedTemplate, setSelectedTemplate] = React.useState(null)
  const [storages, setStorages] = React.useState([])
  const [graphs, setGraphs] = React.useState([])

  const storageConfig = React.useMemo(() => {
    return selectedTemplate?.ingest?.parameters?.find((param) => param.type === 's3_config') || null
  }, [selectedTemplate])

  const handleNext = () => {
    if (!selectedTemplate) {
      setSelectedTemplate({
        collection: {
          stac_version: '1.0.0',
          type: 'Collection',
          id: '',
          description: '',
          links: [],
          extent: {
            spatial: {
              bbox: [[-180, -90, 180, 90]]
            },
            temporal: {
              interval: [[null, null]]
            }
          },
          summaries: {}
        },
        ingest: {}
      })
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1)
    if (activeStep === steps.length - 1) {
      onSelectTemplate(selectedTemplate)
    }
  }

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1)
  }

  const handleReset = () => {
    setActiveStep(0)
  }

  async function fetchTemplates() {
    try {
      const response = await getTemplates()
      response.unshift({
        id: 'blank',
        thumbnail: FileBlankImage,
        name: 'Blank Collection',
        body: {
          collection: {
            stac_version: '1.0.0',
            type: 'Collection',
            id: '',
            description: '',
            links: [],
            extent: {
              spatial: {
                bbox: [[-180, -90, 180, 90]]
              },
              temporal: {
                interval: [[null, null]]
              }
            },
            summaries: {}
          },
          ingest: {}
        }
      })
      setTemplates(response)
    } catch (error) {
      console.error(error)
    }
  }

  async function fetchStorages() {
    try {
      const storages = await getStorages({
        tags: 'writable'
      })
      setStorages(storages)
    } catch (error) {
      console.error(error)
    }
  }

  const selectTemplate = React.useCallback((template) => {
    setSelectedTemplate(template)
    handleNext()
  }, [])

  async function fetchGraphs() {
    try {
      const res = await getGraphs({ tags: 'ingest' })
      res.forEach((graph) => {
        delete graph.id
      })
      setGraphs(res)

      const res2 = await getStorages()
      setStorages(res2)
    } catch (error) {
      notify({ type: 'error', message: 'Failed to get data' })
    }
  }

  function handleGraphChange(event) {
    const selectedGraph = graphs.find((graph) => graph.template_name === event.target.value)
    setSelectedTemplate((prevTemplate) => ({
      ...prevTemplate,
      ingest: selectedGraph
    }))
  }

  React.useEffect(() => {
    fetchTemplates()
    fetchStorages()
    fetchGraphs()
  }, [])

  React.useEffect(() => {
    if (open) {
      setActiveStep(0)
      setSelectedTemplate(null)
    }
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="template-selection-dialog" fullWidth maxWidth="md">
      <DialogTitle>Collection Template</DialogTitle>
      <DialogContent>
        <Box sx={{ width: '100%', mb: 2 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {activeStep === 0 && (
          <Grid container spacing={2}>
            {templates.map((template, index) => (
              <Grid item key={index}>
                <ActionAreaCard {...template} onSelect={selectTemplate} />
              </Grid>
            ))}
          </Grid>
        )}

        {activeStep === 1 && (
          <Box sx={{ width: '75%', mx: 'auto', height: '300px', display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
            <TextField
              label="Collection ID"
              variant="filled"
              fullWidth
              value={selectedTemplate.collection?.id}
              onChange={(e) =>
                setSelectedTemplate({ ...selectedTemplate, collection: { ...selectedTemplate.collection, id: e.target.value } })
              }
            />

            <TextField
              label="Title"
              variant="filled"
              fullWidth
              value={selectedTemplate.collection?.title}
              onChange={(e) =>
                setSelectedTemplate({ ...selectedTemplate, collection: { ...selectedTemplate.collection, title: e.target.value } })
              }
            />

            <TextField
              label="Short Description"
              variant="filled"
              fullWidth
              value={selectedTemplate.collection?.shortDescription}
              onChange={(e) =>
                setSelectedTemplate({
                  ...selectedTemplate,
                  collection: { ...selectedTemplate.collection, short_description: e.target.value }
                })
              }
            />

            <TextField
              label="Description"
              variant="filled"
              fullWidth
              multiline
              rows={4}
              value={selectedTemplate.collection?.description}
              onChange={(e) =>
                setSelectedTemplate({
                  ...selectedTemplate,
                  collection: { ...selectedTemplate.collection, description: e.target.value }
                })
              }
            />
          </Box>
        )}

        {activeStep === 2 && (
          <Box sx={{ width: '75%', mx: 'auto', height: '300px', display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
            {!!selectedTemplate.ingest && (
              <FormControl variant="filled" fullWidth sx={{ mb: 2 }}>
                <InputLabel>Graph</InputLabel>
                <Select onChange={handleGraphChange} value={selectedTemplate.id}>
                  {graphs.map((graph) => (
                    <MenuItem key={graph.template_name} value={graph.template_name}>
                      {graph.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {storageConfig && (
              <FormControl fullWidth variant="filled">
                <InputLabel>{storageConfig.name}</InputLabel>
                <Select
                  value={storageConfig.look_up}
                  onChange={(event) =>
                    setSelectedTemplate({
                      ...selectedTemplate,
                      ingest: {
                        ...selectedTemplate.ingest,
                        parameters: selectedTemplate.ingest.parameters.map((param) => {
                          if (param.type === 's3_config') {
                            return { ...param, look_up: event.target.value }
                          }
                          return param
                        })
                      }
                    })
                  }
                  variant="filled"
                >
                  {storages.map((storage) => (
                    <MenuItem key={storage.id} value={storage.id}>
                      {storage.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        )}

        {activeStep === steps.length ? (
          <React.Fragment>
            <Typography sx={{ mt: 2, mb: 1 }}>All steps completed - you&apos;re finished</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
              <Box sx={{ flex: '1 1 auto' }} />
              <Button onClick={handleReset}>Reset</Button>
            </Box>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
              <Button color="inherit" disabled={activeStep === 0} onClick={handleBack} sx={{ mr: 1 }}>
                Back
              </Button>
              <Box sx={{ flex: '1 1 auto' }} />
              <Button onClick={handleNext}>{activeStep === steps.length - 1 ? 'Finish' : 'Next'}</Button>
            </Box>
          </React.Fragment>
        )}
      </DialogContent>
    </Dialog>
  )
}

TemplateSelectionDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSelectTemplate: PropTypes.func.isRequired
}

export { TemplateSelectionDialog }
