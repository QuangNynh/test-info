import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import 'ol/ol.css'
import Map from 'ol/Map'
import View from 'ol/View'
import PropTypes from 'prop-types'
import { apply } from 'ol-mapbox-style'
import LayerGroup from 'ol/layer/Group'
import { fromLonLat } from 'ol/proj' // Import the projection utility
import PlaceSearch from 'components/PlaceSearch'
import config from 'config'
// Create a context for the map
const MapContext = createContext()

function getBaseMapLayer() {
  const layerGroup = new LayerGroup()
  apply(layerGroup, config.mapStyleUrl)
  return layerGroup
}

// Create a provider component
export const MapProvider = ({ children, leftControlVisible }) => {
  const [map, setMap] = useState(null)
  const mapRef = useRef()

  useEffect(() => {
    const initialMap = new Map({
      target: mapRef.current,
      layers: [getBaseMapLayer()],
      view: new View({
        projection: 'EPSG:3857',
        center: [0, 0],
        zoom: 2
      })
    })

    setMap(initialMap)

    return () => initialMap.setTarget(undefined)
  }, [])

  return (
    <MapContext.Provider value={map}>
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <div ref={mapRef} style={{ width: '100%', height: '100%' }}>
          {children}
        </div>
        <div style={{ position: 'absolute', top: 8, left: leftControlVisible ? 390 : 40, width: 420 }}>
          <PlaceSearch
            onSelect={({ raw, coords }) => {
              if (map) {
                const view = map.getView()
                if (raw.bbox) {
                  const [west, south, east, north] = raw.bbox

                  const bottomLeft = fromLonLat([west, south])
                  const topRight = fromLonLat([east, north])

                  const extent = [bottomLeft[0], bottomLeft[1], topRight[0], topRight[1]]

                  view.fit(extent, {
                    padding: [20, 20, 20, 20]
                  })
                } else {
                  const center = fromLonLat([coords.lng, coords.lat])
                  view.setCenter(center)
                  view.setZoom(14)
                }
              }
            }}
          />
        </div>
      </div>
    </MapContext.Provider>
  )
}

MapProvider.propTypes = {
  children: PropTypes.oneOfType([PropTypes.arrayOf(PropTypes.node), PropTypes.node])
}

// Custom hook to use the map context
export const useMap = () => {
  return useContext(MapContext)
}
