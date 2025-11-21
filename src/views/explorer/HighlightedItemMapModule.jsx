import { useMap } from './Map'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import GeoJSON from 'ol/format/GeoJSON'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import Style from 'ol/style/Style'
import Stroke from 'ol/style/Stroke'
import { Fill } from 'ol/style'

const HighlightedItemMapModule = ({ highlightedItem }) => {
  const highlightedItemLayer = useRef(null)

  const map = useMap()

  if (!map) return

  if (highlightedItemLayer.current) {
    map.removeLayer(highlightedItemLayer.current)
    highlightedItemLayer.current = null
  }

  if (!highlightedItem) return

  highlightedItemLayer.current = new VectorLayer({
    source: new VectorSource({
      features: new GeoJSON().readFeatures(
        {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: highlightedItem.geometry
            }
          ]
        },
        {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857'
        }
      )
    }),
    zIndex: 1,
    style: new Style({
      fill: new Fill({
        color: 'rgba(255, 255, 255, 0.2)'
      }),
      stroke: new Stroke({
        color: 'orange',
        width: 2
      })
    })
  })

  map.addLayer(highlightedItemLayer.current)

  return null
}

HighlightedItemMapModule.propTypes = {
  highlightedItem: PropTypes.object
}

export default HighlightedItemMapModule
