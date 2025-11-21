import React, { createContext, useState, useContext } from 'react'
import PropTypes from 'prop-types'

const AOIContext = createContext()

export const AOIProvider = ({ children }) => {
  const [shouldRefetch, setShouldRefetch] = useState(false)
  const [currentAOI, setCurrentAOI] = useState(null)

  const triggerRefetch = (id = null) => {
    setShouldRefetch(true)
    if (id) setCurrentAOI(id)
  }

  const resetRefetch = () => {
    setShouldRefetch(false)
    setCurrentAOI(null)
  }

  return <AOIContext.Provider value={{ shouldRefetch, triggerRefetch, resetRefetch, currentAOI }}>{children}</AOIContext.Provider>
}

AOIProvider.propTypes = {
  children: PropTypes.node
}

export const useAOIContext = () => useContext(AOIContext)
