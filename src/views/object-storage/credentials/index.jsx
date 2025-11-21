/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useEffect } from 'react'
import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, TextField } from '@mui/material'
import { LoadingButton } from '@mui/lab'
import { CloudCredentialsType } from 'views/object-storage/constants'
import { useParams } from 'react-router-dom'
import { getStorageCredentials } from 'api/cloud_storages'
import { updateStorageCredentials } from 'api/cloud_storages'
import { useNotification } from 'hooks/useNotification'
import { useNavigate } from 'react-router-dom'

const cloudCredentialsValues = Object.values(CloudCredentialsType)

const index = () => {
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(false)
  const [form, setForm] = useState({
    credentials_type: '',
    access_key: '',
    secret_key: ''
  })
  const [errors, setErrors] = useState({})
  const notify = useNotification()
  const navigate = useNavigate()

  const validateForm = () => {
    const newErrors = {}
    if (!form.credentials_type) newErrors.credentials_type = 'Credentials type is required'
    if (form.credentials_type === CloudCredentialsType.KEY_SECRET_KEY_PAIR) {
      if (!form.access_key) newErrors.access_key = 'Access key is required'
      if (!form.secret_key) newErrors.secret_key = 'Secret key is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleCreate = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      await updateStorageCredentials(id, {
        credentials_type: form.credentials_type,
        credentials: `${form.access_key}:${form.secret_key}`
      })
      setIsLoading(false)
      notify({ type: 'success', message: 'Credentials of storage changed successfully' })
      navigate('/storage')
    } catch (error) {
      setIsLoading(false)
      notify({ type: 'error', message: 'Failed to change credentials of storage' })
    }
  }

  const fetchCredentials = async () => {
    try {
      const response = await getStorageCredentials(id)
      setForm({
        credentials_type: response.credentials_type,
        access_key: response.credentials.split(':')[0],
        secret_key: response.credentials.split(':')[1]
      })
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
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
          Cloud Storage Credentials
        </Typography>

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

        {form.credentials_type === CloudCredentialsType.KEY_SECRET_KEY_PAIR && (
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

        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <Box></Box>
          <LoadingButton variant="contained" onClick={handleCreate} loading={isLoading}>
            Submit
          </LoadingButton>
        </Box>
      </Box>
    </BreadcrumbsLayout>
  )
}

export default index
