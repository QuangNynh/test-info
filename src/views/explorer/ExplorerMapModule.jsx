import { MapModule } from 'modules/MapModule'
import { useEffect } from 'react'
import { useMap } from './Map'

const DiscoveryMapModule = () => {
  const map = useMap()

  // Sync MapModule with current map
  // TODO: Remove MapModule.js and this module
  useEffect(() => {
    if (!map) return

    MapModule.map = map
  }, [map])

  return null
}

export default DiscoveryMapModule
