import React, { useState } from 'react'

import PropTypes from 'prop-types'

import { FormControl, MenuItem, Select } from '@mui/material'

function DatasourceSelect({ param, datasources }) {
  const [datasource, setDatasource] = useState()

  const handleChange = (e) => {
    setDatasource(e.target.value)
    const datasource = e.target.value
    param['look_up'] = datasource.id
  }

  return (
    <FormControl fullWidth sx={{ flexGrow: 1, padding: '0 8px' }}>
      <Select value={datasource} onChange={handleChange} size="small">
        {datasources &&
          datasources?.map((datasource) => (
            <MenuItem key={datasource.id} value={datasource}>
              {datasource.name}
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  )
}

DatasourceSelect.propTypes = {
  param: PropTypes.object,
  datasources: PropTypes.array
}

export default DatasourceSelect
