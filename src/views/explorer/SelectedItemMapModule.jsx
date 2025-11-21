import { useMap } from './Map'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import TileLayer from 'ol/layer/Tile'
import { ImageTile } from 'ol/source'
import { transformExtent } from 'ol/proj'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import { Fill, Stroke, Style } from 'ol/style'
import WfTileService from '../../services/wftile'

const SelectedItemMapModule = ({ items, selected, isTileLayerPreview }) => {
  const lastSelected = useRef({})
  const mapLayerItemMapper = useRef({})
  const lastIsTileLayerPreview = useRef(false)

  const map = useMap()

  // Sync selected items with map
  if (!map) return

  const createItemTileLayer = async (item) => {
    if (isTileLayerPreview) {
      let tileUrl = item.links.find((l) => l.rel === 'xyz_tile')?.href

      if (!tileUrl && item.assets) {
        tileUrl = await WfTileService.getTileUrl(item)
      }

      if (!tileUrl) {
        throw new Error('No tile url found for item: ' + item.id)
      }

      console.log('Tile URL:', tileUrl)
      return new TileLayer({
        extent: transformExtent(item.bbox, 'EPSG:4326', 'EPSG:3857'),
        source: new ImageTile({
          url: tileUrl,
          minZoom: 0,
          maxZoom: 22
        })
      })
    } else {
      return new VectorLayer({
        source: new VectorSource({
          features: new GeoJSON().readFeatures(
            {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  geometry: item.geometry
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
            color: 'rgba(56, 142, 60, 0.2)'
          }),
          stroke: new Stroke({
            color: 'green',
            width: 2
          })
        })
      })
    }
  }

  async function init() {
    if (lastIsTileLayerPreview.current !== isTileLayerPreview) {
      lastIsTileLayerPreview.current = isTileLayerPreview

      // Clear all current
      Object.keys(mapLayerItemMapper.current).forEach((itemId) => {
        const imageLayer = mapLayerItemMapper.current[itemId]

        if (!imageLayer) return

        map.removeLayer(imageLayer)

        delete mapLayerItemMapper.current[itemId]
      })

      // Recreate
      const selectedItemIds = Object.keys(selected).filter((itemId) => selected[itemId])
      for (const itemId of selectedItemIds) {
        const item = items[itemId]

        const itemLayer = await createItemTileLayer(item)

        mapLayerItemMapper.current[itemId] = itemLayer

        map.addLayer(itemLayer)
      }
    } else {
      // Newly selected items
      const newlySelected = Object.keys(selected).filter((itemId) => selected[itemId] && !lastSelected.current[itemId])

      // Deselected items
      const deselected = Object.keys(lastSelected.current).filter((itemId) => lastSelected.current[itemId] && !selected[itemId])

      // Add newly selected items
      for (const itemId of newlySelected) {
        const item = items[itemId]

        const itemLayer = await createItemTileLayer(item)

        mapLayerItemMapper.current[itemId] = itemLayer

        map.addLayer(itemLayer)
      }

      // Remove deselected items
      deselected.forEach((itemId) => {
        const imageLayer = mapLayerItemMapper.current[itemId]

        if (!imageLayer) return

        map.removeLayer(imageLayer)

        delete mapLayerItemMapper.current[itemId]
      })

      // Update Last selected
      lastSelected.current = { ...selected }

      return null
    }
  }

  init()
}

SelectedItemMapModule.propTypes = {
  items: PropTypes.object,
  selected: PropTypes.object,
  isTileLayerPreview: PropTypes.bool
}

export default SelectedItemMapModule
