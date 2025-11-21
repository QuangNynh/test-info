import React, { useState, useEffect } from 'react'
import { Box, Typography, TextField, FormControl, InputLabel, Select, MenuItem, Button, Autocomplete, Chip } from '@mui/material'
import { LoadingButton } from '@mui/lab'
import { createStorage, getStorage, updateStorage } from 'api/cloud_storages'
import { useLoading } from 'hooks/useLoading'
import { useNotification } from 'hooks/useNotification'
import { useNavigate, useParams } from 'react-router-dom'
import { CloudCredentialsType, CloudStorageProviders } from 'views/object-storage/constants'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import { IconSettings } from '@tabler/icons-react'

const cloudCredentialsValues = Object.values(CloudCredentialsType)
const FORCE_PATH_STYLE_OPTIONS = [
  { value: true, label: 'True' },
  { value: false, label: 'False' }
]
const CreateStorage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const { startLoading, stopLoading } = useLoading()
  const notify = useNotification()
  const navigate = useNavigate()
  const { id } = useParams()
  const [form, setForm] = useState({
    name: '',
    description: '',
    bucket: '',
    provider_type: '',
    credentials_type: '',
    access_key: '',
    secret_key: '',
    specific_attributes: {
      endpoint: '',
      prefix: '',
      // asset_prefix_url: '',
      region: '',
      force_path_style: true
    },
    tags: []
  })
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    if (!form.name) newErrors.name = 'Name is required'
    if (!form.provider_type) newErrors.provider_type = 'Provider is required'
    if (form.provider_type === 'AWS_S3_BUCKET') {
      if (!form.bucket) newErrors.bucket = 'Bucket name is required'

      if (id === 'create') {
        if (!form.credentials_type) newErrors.credentials_type = 'Credentials type is required'
        if (form.credentials_type === CloudCredentialsType.KEY_SECRET_KEY_PAIR) {
          if (!form.access_key) newErrors.access_key = 'Access key is required'
          if (!form.secret_key) newErrors.secret_key = 'Secret key is required'
        }
      }
      // if (!form.specific_attributes.endpoint) newErrors.endpoint = 'Endpoint URL is required'
      // if (!form.specific_attributes.asset_prefix_url) newErrors.asset_prefix_url = 'Asset Prefix URL is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleCreate = async () => {
    if (!validateForm()) return

    try {
      setIsLoading(true)
      startLoading('createStorage')
      if (id !== 'create') {
        await updateStorage(id, form)
      } else {
        await createStorage(form)
      }
      navigate('/storage')
    } catch (error) {
      notify({ type: 'error', message: 'Failed to create storage' })
    } finally {
      setIsLoading(false)
      stopLoading('createStorage')
    }
  }

  const fetchStorage = async () => {
    try {
      startLoading('fetchStorage')
      const response = await getStorage(id)
      // const form = response
      // if (form.credentials_type === CloudCredentialsType.KEY_SECRET_KEY_PAIR) {
      //   const [access_key, secret_key] = form.credentials?.split(':')
      //   form.access_key = access_key
      //   form.secret_key = secret_key
      // }
      if (!response.tags) response.tags = []
      setForm(response)
    } catch (error) {
      console.log(error)
      notify({ type: 'error', message: 'Failed to fetch storage' })
    } finally {
      stopLoading('fetchStorage')
    }
  }

  useEffect(() => {
    if (id !== 'create') fetchStorage()
  }, [])

  return (
    <BreadcrumbsLayout
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}
      endName={id !== 'create' ? 'Storage Details' : 'Create Storage'}
    >
      <Box
        sx={{
          display: 'flex',
          width: '60%',
          height: '100%',
          flexDirection: 'column',
          gap: 2,
          p: 2,
          borderRadius: 4
        }}
      >
        <Typography variant="h3" component="span">
          Cloud Storage
        </Typography>

        <TextField
          variant="filled"
          label="Display Name"
          required
          value={form.name}
          error={!!errors.name}
          helperText={errors.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <TextField
          variant="filled"
          label="Description"
          multiline
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <Autocomplete
          multiple
          freeSolo
          options={[]}
          value={form.tags}
          onChange={(e, value) => setForm({ ...form, tags: value })}
          renderTags={(value) => value.map((val, index) => <Chip size="small" key={index} label={val} sx={{ marginRight: '4px' }} />)}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="filled"
              label="Tags"
              placeholder="List of tags describing the Storage. Press Enter to add tags."
            />
          )}
        />

        <FormControl fullWidth error={!!errors.provider_type} variant="filled">
          <InputLabel id="provider-select-label">Provider *</InputLabel>
          <Select
            labelId="provider-select-label"
            required
            label="Provider"
            value={form.provider_type}
            onChange={(e) => setForm({ ...form, provider_type: e.target.value })}
          >
            {CloudStorageProviders.map((provider) => (
              <MenuItem key={provider.type} value={provider.type}>
                {provider.name}
              </MenuItem>
            ))}
          </Select>
          {errors.provider_type && <Typography color="error">{errors.provider_type}</Typography>}
        </FormControl>

        {form.provider_type === 'AWS_S3_BUCKET' && (
          <Box sx={{ width: '100%', pl: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              required
              variant="filled"
              label="Region"
              value={form.specific_attributes.region}
              error={!!errors.region}
              helperText={errors.region}
              onChange={(e) => setForm({ ...form, specific_attributes: { ...form.specific_attributes, region: e.target.value } })}
            />
            <TextField
              required
              variant="filled"
              label="Bucket Name"
              value={form.bucket}
              error={!!errors.bucket}
              helperText={errors.bucket}
              onChange={(e) => setForm({ ...form, bucket: e.target.value })}
            />
            {id == 'create' && (
              <FormControl fullWidth error={!!errors.credentials_type} variant="filled">
                <InputLabel id="credentials-type-select-label">Credentials Type</InputLabel>
                <Select
                  labelId="credentials-type-select-label"
                  required
                  label="Credentials Type"
                  value={form.credentials_type}
                  onChange={(e) => setForm({ ...form, credentials_type: e.target.value })}
                >
                  {cloudCredentialsValues.map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </Select>
                {errors.credentials_type && <Typography color="error">{errors.credentials_type}</Typography>}
              </FormControl>
            )}
            {id === 'create' && form.credentials_type === CloudCredentialsType.KEY_SECRET_KEY_PAIR && (
              <>
                <TextField
                  required
                  variant="filled"
                  label="Access key ID"
                  type="password"
                  value={form.access_key}
                  error={!!errors.access_key}
                  helperText={errors.access_key}
                  onChange={(e) => setForm({ ...form, access_key: e.target.value })}
                />
                <TextField
                  required
                  variant="filled"
                  label="Secret access key"
                  type="password"
                  value={form.secret_key}
                  error={!!errors.secret_key}
                  helperText={errors.secret_key}
                  onChange={(e) => setForm({ ...form, secret_key: e.target.value })}
                />
              </>
            )}
            <TextField
              // required
              variant="filled"
              label="Endpoint URL"
              value={form.specific_attributes.endpoint}
              // error={!!errors.endpoint}
              // helperText={errors.endpoint}
              onChange={(e) => setForm({ ...form, specific_attributes: { ...form.specific_attributes, endpoint: e.target.value } })}
            />
            <FormControl fullWidth error={!!errors.force_path_style} variant="filled">
              <InputLabel id="provider-select-label">Force Path Style</InputLabel>
              <Select
                labelId="provider-select-label"
                required
                label="Provider"
                value={form.specific_attributes.force_path_style}
                onChange={(e) =>
                  setForm({ ...form, specific_attributes: { ...form.specific_attributes, force_path_style: e.target.value } })
                }
              >
                {FORCE_PATH_STYLE_OPTIONS.map((item, i) => (
                  <MenuItem key={i} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.force_path_style && <Typography color="error">{errors.force_path_style}</Typography>}
            </FormControl>
          </Box>
        )}

        {form.provider_type === 'DEFAULT' && (
          <Box sx={{ width: '100%', pl: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              required
              variant="filled"
              label="Bucket Name"
              value={form.bucket}
              error={!!errors.bucket}
              helperText={errors.bucket}
              onChange={(e) => setForm({ ...form, bucket: e.target.value })}
            />
          </Box>
        )}

        <TextField
          variant="filled"
          label="Prefix"
          value={form.specific_attributes.prefix}
          onChange={(e) => setForm({ ...form, specific_attributes: { ...form.specific_attributes, prefix: e.target.value } })}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          {id !== 'create' && form.provider_type === 'AWS_S3_BUCKET' ? (
            <Button variant="outlined" onClick={() => navigate(`/storage/${id}/credentials`)} startIcon={<IconSettings size="16" />}>
              Credentials
            </Button>
          ) : (
            <Box />
          )}
          <Box>
            <Button variant="outlined" onClick={() => navigate('/storage')} sx={{ mr: 2 }}>
              Cancel
            </Button>
            <LoadingButton variant="contained" onClick={handleCreate} loading={isLoading}>
              Submit
            </LoadingButton>
          </Box>
        </Box>
      </Box>
    </BreadcrumbsLayout>
  )
}

export default CreateStorage
