import 'mapbox-gl/dist/mapbox-gl.css'
import { useCallback, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import { AppBar, Box, Button, Dialog, Toolbar, Typography } from '@mui/material'
mapboxgl.accessToken = 'pk.eyJ1IjoidHJpZW5uZ3V5ZW4iLCJhIjoiY2xoNHV0cG1xMDI1NDNlczgxMnV1bWZqNyJ9.GcTfYm213EVxVNHWRU3Z_g'

const MapDialog = ({ open, handleClose, tileJSON, info, legendImageUrl, labelUrl }) => {
  const [map, setMap] = useState(null)

  // Generate random color for each label source
  const getRandomColor = () => {
    const colors = [
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#96CEB4',
      '#FFEAA7',
      '#DDA0DD',
      '#98D8C8',
      '#F7DC6F',
      '#BB8FCE',
      '#85C1E9',
      '#F8C471',
      '#82E0AA',
      '#F1948A',
      '#85C1E9',
      '#D7BDE2'
    ]
    return colors[Math.floor(Math.random() * colors.length)]
  }
  const mapContainerRef = useCallback(
    (node) => {
      if (node !== null && open && info && info.bounds && Array.isArray(info.bounds) && info.bounds.length === 4) {
        // Validate bounds values are numbers
        const [minX, minY, maxX, maxY] = info.bounds
        if (isNaN(minX) || isNaN(minY) || isNaN(maxX) || isNaN(maxY)) {
          console.error('Invalid bounds values:', info.bounds)
          return
        }

        const centerLng = (minX + maxX) / 2
        const centerLat = (minY + maxY) / 2

        const newMap = new mapboxgl.Map({
          container: node,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [centerLng, centerLat],
          zoom: info.minzoom || 1,
          minZoom: 2,
          maxZoom: 20,
          attributionControl: false
        })

        newMap.on('load', () => {
          if (info.tiles) {
            newMap.addSource('custom-tiles', {
              type: 'raster',
              tiles: info.tiles,
              tileSize: 256,
              bounds: info.bounds
            })

            newMap.addLayer({
              id: 'custom-tile-layer',
              type: 'raster',
              source: 'custom-tiles',
              minzoom: 0,
              maxzoom: 22
            })
          }

          if (labelUrl)
            labelUrl.forEach((url, index) => {
              const randomColor = getRandomColor()
              fetch(url)
                .then((response) => response.json())
                .then((data) => {
                  newMap.addSource(`labels-${index}`, {
                    type: 'geojson',
                    data: data
                  })

                  newMap.addLayer({
                    id: `labels-fill-${index}`,
                    type: 'fill',
                    source: `labels-${index}`,
                    layout: {},
                    paint: {
                      'fill-color': randomColor,
                      'fill-opacity': 0.5
                    }
                  })

                  newMap.addLayer({
                    id: `labels-outline-${index}`,
                    type: 'line',
                    source: `labels-${index}`,
                    layout: {},
                    paint: {
                      'line-color': randomColor,
                      'line-width': 2
                    }
                  })
                })
                .catch((error) => console.error('Error loading GeoJSON:', error))
            })

          // Validate bounds before fitting
          if (info.bounds && Array.isArray(info.bounds) && info.bounds.length === 4) {
            const [minX, minY, maxX, maxY] = info.bounds
            if (!isNaN(minX) && !isNaN(minY) && !isNaN(maxX) && !isNaN(maxY)) {
              newMap.fitBounds(info.bounds, {
                padding: 50,
                animate: false
              })
            }
          }
        })

        setMap(newMap)
      }
    },
    [open, info, tileJSON]
  )

  useEffect(() => {
    return () => {
      if (map) map.remove()
    }
  }, [map])

  return (
    <Dialog fullScreen open={open} onClose={handleClose}>
      <AppBar sx={{ position: 'relative' }}>
        <Toolbar>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h5" color="inherit">
            {info?.item_id}
          </Typography>
          <Button autoFocus color="inherit" onClick={handleClose}>
            Close
          </Button>
        </Toolbar>
      </AppBar>
      <Box
        ref={mapContainerRef}
        sx={{
          width: '100%',
          height: 'calc(100vh - 64px)',
          visibility: open ? 'visible' : 'hidden'
        }}
      />
      {legendImageUrl && (
        <Box
          component="img"
          src={legendImageUrl}
          alt="Map Legend"
          sx={{
            position: 'absolute',
            bottom: 16,
            right: 16,
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            border: '1px solid #ccc',
            padding: '8px'
          }}
        />
      )}
    </Dialog>
  )
}

export default MapDialog
