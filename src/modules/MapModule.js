import Draw, { createBox } from 'ol/interaction/Draw'

import BaseEvent from 'ol/events/Event'
import GeoJSON from 'ol/format/GeoJSON'
import { Observable } from 'ol'
import Stroke from 'ol/style/Stroke'
import Style from 'ol/style/Style'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { transformExtent } from 'ol/proj'

class MapModuleEvent extends BaseEvent {
  constructor(type, data) {
    super(type)

    this.data = data
  }
}

export const MapModuleEvents = {
  CURRENT_AOI_CHANGED: 'current-aoi-changed'
}

export const MapModule = {
  map: null,
  vectorSource: null,
  draw: null,
  isDrawing: false,
  aoiId: null,

  currentAreaOfInterestLayer: null,
  currentAoiGeometry: null,

  bus: new Observable(),

  setCurrentAOI(geojson) {
    let geometry = null

    if (geojson && geojson.type === 'Polygon') {
      geometry = geojson
    } else if (geojson && geojson.type === 'Feature' && geojson.geometry && geojson.geometry.type === 'Polygon') {
      geometry = geojson.geometry
    } else if (geojson && geojson.type === 'FeatureCollection' && geojson.features && geojson.features.length > 0) {
      const firstFeature = geojson.features[0]
      if (firstFeature.geometry && (firstFeature.geometry.type === 'Polygon' || firstFeature.geometry.type === 'MultiPolygon')) {
        geometry = firstFeature.geometry
      }
    }

    this.currentAoiGeometry = geometry

    this.bus.dispatchEvent(new MapModuleEvent(MapModuleEvents.CURRENT_AOI_CHANGED, geometry))
  },

  viewGeoJson(geojson) {
    if (!this.map) return

    if (this.currentAreaOfInterestLayer) {
      this.map.removeLayer(this.currentAreaOfInterestLayer)

      this.currentAreaOfInterestLayer = null
      this.setCurrentAOI(null)
    }

    if (!geojson) return

    this.setCurrentAOI(geojson)

    const source = new VectorSource({
      features: new GeoJSON().readFeatures(geojson, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857'
      })
    })

    this.currentAreaOfInterestLayer = new VectorLayer({
      source,
      zIndex: 2,
      style: new Style({
        stroke: new Stroke({
          color: 'red',
          width: 2
        })
      })
    })

    this.map.addLayer(this.currentAreaOfInterestLayer)

    this.map.getView().fit(source.getExtent(), {
      padding: [50, 50, 50, 50],
      duration: 0
    })
  },

  addDrawInteraction(drawType) {
    if (!this.map) throw new Error('Map is not initialized')

    if (this.draw) {
      this.map.removeInteraction(this.draw)
      this.draw = null
    }

    if (!this.vectorSource) {
      this.vectorSource = new VectorSource({ wrapX: false })
    }

    const vectorLayer = new VectorLayer({
      source: this.vectorSource
    })

    this.map.addLayer(vectorLayer)

    switch (drawType) {
      case 'Rectangle':
        this.draw = new Draw({
          source: this.vectorSource,
          type: 'Circle',
          geometryFunction: createBox()
        })
        break
      case 'Polygon':
        this.draw = new Draw({
          source: this.vectorSource,
          type: drawType
        })
        break
      default:
        throw new Error('Invalid geometry type')
    }

    this.map.addInteraction(this.draw)
  },

  getFeatures: function () {
    if (!this.vectorSource) return null

    const features = this.vectorSource.getFeatures()
    features.forEach(function (feature) {
      const geometry = feature.getGeometry()
      geometry.transform('EPSG:3857', 'EPSG:4326')
    })

    const geojson = new GeoJSON().writeFeaturesObject(features)

    return geojson
  },

  clearDrawings: function () {
    if (this.map && this.vectorSource) {
      this.vectorSource.clear()

      this.map
        .getLayers()
        .getArray()
        .filter((layer) => layer instanceof VectorLayer)
        .forEach((layer) => this.map.removeLayer(layer))

      this.vectorSource = null

      if (this.draw) {
        this.map.removeInteraction(this.draw)
        this.draw = null
      }
    }
  },
  clearCurrentAOI() {
    if (this.map && this.currentAreaOfInterestLayer) {
      this.map.removeLayer(this.currentAreaOfInterestLayer)
      this.currentAreaOfInterestLayer = null
      this.currentAoiGeometry = null
      this.setCurrentAOI(null)
    }
  },
  zoomTo(bounds) {
    if (!this.map) return

    if (!bounds || bounds.length !== 4) {
      console.warn('Invalid bounds for zoomTo:', bounds)
      return
    }

    const view = this.map.getView()

    // Chuyển đổi hệ tọa độ
    const extent = transformExtent(bounds, 'EPSG:4326', view.getProjection())

    view.fit(extent, {
      padding: [50, 50, 50, 50],
      duration: 500
    })
  }
}
