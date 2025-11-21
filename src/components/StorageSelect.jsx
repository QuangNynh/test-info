/* eslint-disable react/prop-types */
import { FormControl, MenuItem, Select, InputLabel } from '@mui/material'
import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { getStorages } from 'api/cloud_storages'

function StorageSelect({ param }) {
  const [storage, setStorage] = useState(param.look_up)
  const [storages, setStorages] = useState([])

  const handleChange = (e) => {
    setStorage(e.target.value)
    param['look_up'] = e.target.value
  }

  async function fetchStorages() {
    const storages = await getStorages({
      tags: param['rolodex:tags'] || ''
    })
    setStorages(storages)
  }

  React.useEffect(() => {
    fetchStorages()
  }, [param])

  return (
    <FormControl fullWidth variant="filled">
      <InputLabel>{param.name}</InputLabel>
      <Select label={param.name} value={storage} onChange={handleChange} size="small" variant="filled">
        {storages &&
          storages?.map((storage) => (
            <MenuItem key={storage.id} value={storage.id}>
              {storage.name}
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  )
}

StorageSelect.propTypes = {
  param: PropTypes.object,
  storages: PropTypes.array,
  datasources: PropTypes.array
}

export default StorageSelect
