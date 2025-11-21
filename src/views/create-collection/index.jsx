import { Box, Button, Card, CardActionArea, CardContent, CardMedia, Paper, Typography } from '@mui/material'
import { IconCloudUpload, IconSettings } from '@tabler/icons-react'
/* eslint-disable react/prop-types */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useState } from 'react'
import { createCollection, updateCollection } from 'api/collections'

import AssetsSection from './components/AssetsSection'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import CodeEditor from 'components/code-editor'
import DescriptionSection from './components/DescriptionSection'
import ExtensionsSection from './components/ExtensionsSection'
import ExtentSection from './components/ExtentSection'
import IDSection from './components/IDSection'
import IngestSection from './components/IngestSection'
import ItemAssetsSection from './components/ItemAssetsSection'
import KeywordSection from './components/KeywordSection'
import LicenseSection from './components/LicenseSection'
import LinksSection from './components/LinksSection'
import PerfectScrollbar from 'react-perfect-scrollbar'
import PropTypes from 'prop-types'
import ProvidersSection from './components/ProvidersSection'
import { TemplateSelectionDialog } from './components/TemplateDialog'
import TitleSection from './components/TitleSection'
import { collectionDefault } from './constants'
import { debounce } from 'lodash'
import { getCollectionInfo } from 'api/collections'
import { styled } from '@mui/material/styles'
import { useConfirmDialog } from 'contexts/ConfirmDialogContext'
import { useForm } from 'react-hook-form'
import { useLoading } from 'hooks/useLoading'
import { useNavigate } from 'react-router-dom'
import { useNotification } from 'hooks/useNotification'
import { useParams } from 'react-router-dom'

export default function CreateCollectionView() {
  const { id } = useParams()
  const { handleSubmit, control, watch, setValue } = useForm({ defaultValues: collectionDefault })
  const formValues = watch()
  const [editorCode, setEditorCode] = useState(JSON.stringify(collectionDefault, null, 2))
  const { openDialog } = useConfirmDialog()
  const notify = useNotification()
  const navigate = useNavigate()
  const { startLoading, stopLoading } = useLoading()
  const [open, setOpen] = useState(false)

  function handleClose() {
    setOpen(false)
  }

  async function onSubmit(data) {
    if (id !== 'create' && data.collection.id !== id) {
      notify({ type: 'error', message: 'Collection ID cannot be changed' })
      return
    }

    try {
      startLoading('createCollection')
      if (id === 'create') {
        await createCollection({
          collection: data.collection,
          meta: {
            ingest: data.ingest
          }
        })
        navigate('/collections')
        notify({ type: 'success', message: 'Collection created successfully' })
      } else {
        await updateCollection(id, {
          collection: { ...data.collection, links: [] },
          meta: {
            ingest: data.ingest
          }
        })
        navigate('/collections')
        notify({ type: 'success', message: 'Collection updated successfully' })
      }
    } catch (err) {
      notify({ type: 'error', message: err.message })
    } finally {
      stopLoading('createCollection')
    }
  }

  const handleEditorChange = useCallback(
    debounce((newCode) => {
      if (!newCode) return
      try {
        startLoading('updateEditor')
        const updatedValues = JSON.parse(newCode)
        setEditorCode(newCode)
        setValue('collection', updatedValues.collection)
        setValue('ingest', updatedValues.ingest)
      } catch (err) {
        console.error('Invalid JSON format', err)
      } finally {
        stopLoading('updateEditor')
      }
    }, 1000),
    []
  )

  const debouncedSetEditorCode = useCallback(
    debounce((newCode) => {
      setEditorCode(newCode)
    }, 500),
    []
  )

  function handleFileChange(event) {
    try {
      const file = event.target.files[0]
      const reader = new FileReader()
      reader.onload = () => {
        handleEditorChange(reader.result)
        event.target.value = null
      }
      reader.readAsText(file)
    } catch (err) {
      notify({ type: 'error', message: 'Failed to read file' })
    }
  }

  function handleSelectTemplate(body) {
    setValue('collection', body.collection)
    setValue('ingest', body.ingest)

    setOpen(false)
  }

  useEffect(() => {
    const newFormValue = JSON.stringify(formValues, null, 2)
    if (newFormValue !== editorCode) {
      debouncedSetEditorCode(newFormValue)
    }
  }, [formValues])

  useEffect(() => {
    if (id !== 'create') {
      // Properly handle async operation inside useEffect
      const loadCollection = async () => {
        try {
          const response = await getCollectionInfo(id)
          setValue('collection', response.collection)
          setValue('ingest', response.meta?.ingest)
        } catch (error) {
          console.error('Failed to load collection:', error)
          notify({ type: 'error', message: 'Failed to load collection' })
        }
      }

      loadCollection()
    } else {
      setOpen(true)
    }
  }, [id, setValue])

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', gap: 2 }}>
      <TemplateSelectionDialog open={open} onClose={handleClose} onSelectTemplate={handleSelectTemplate} />
      <Paper
        elevation={3}
        sx={{ flex: 1, height: '100%', p: 3, display: 'flex', flexDirection: 'column', gap: 1 }}
        component="form"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Box sx={{ flexGrow: 1, height: '70vh' }}>
          <PerfectScrollbar sx={{ flex: 1, minHeight: 0 }}>
            <IDSection control={control}></IDSection>
            <TitleSection control={control}></TitleSection>
            <DescriptionSection control={control}></DescriptionSection>
            <KeywordSection control={control} watch={watch}></KeywordSection>
            <LicenseSection control={control}></LicenseSection>
            <ProvidersSection control={control}></ProvidersSection>
            <ExtentSection control={control}></ExtentSection>
            <ExtensionsSection control={control}></ExtensionsSection>
            {/* <LinksSection control={control}></LinksSection> */}
            <AssetsSection control={control} setValue={setValue}></AssetsSection>
            <ItemAssetsSection control={control} setValue={setValue}></ItemAssetsSection>
            <IngestSection control={control} setValue={setValue}></IngestSection>
          </PerfectScrollbar>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Button onClick={() => setOpen(true)} startIcon={<IconSettings size={18} />} size="small">
            Template
          </Button>
          <Box>
            <Button component="label" role={undefined} tabIndex={-1} startIcon={<IconCloudUpload size={18} />} size="small">
              Upload file
              <VisuallyHiddenInput type="file" accept="application/json" onChange={handleFileChange} />
            </Button>
            <Button sx={{ ml: 2 }} type="submit" variant="contained">
              {id !== 'create' ? 'Update' : 'Create'}
            </Button>
          </Box>
        </Box>
      </Paper>
      <Box sx={{ flex: 1, height: '100%' }}>
        <CodeEditor code={JSON.stringify(formValues, null, 2)} setCode={handleEditorChange}></CodeEditor>
      </Box>
    </BreadcrumbsLayout>
  )
}

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
})

function ActionAreaCard(props) {
  return (
    <Card sx={{ width: 200, height: '100%' }}>
      <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column' }} onClick={() => props.handleClickTemplate(props.id)}>
        <CardMedia component="img" height="140" image={props.thumbnail} alt="thumbail" />
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography gutterBottom variant="h5" component="div">
            {props.description}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}

ActionAreaCard.propTypes = {
  props: PropTypes.object.isRequired,
  handleClickTemplate: PropTypes.func.isRequired
}

ActionAreaCard.propTypes = {
  props: PropTypes.object.isRequired
}
