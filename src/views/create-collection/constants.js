export const collectionDefault = {
  collection: {
    type: 'Collection',
    stac_version: '1.0.0',
    id: '',
    title: '',
    short_description: '',
    description: '',
    keywords: [],
    license: '',
    providers: [],
    extent: {
      spatial: {
        bbox: [[-180, -90, 180, 90]]
      },
      temporal: {
        interval: [[undefined, undefined]]
      }
    },
    summaries: {},
    links: [],
    assets: {},
    item_assets: {},
    stac_extensions: []
  },
  ingest: {}
}

export const stacExtensions = [
  'https://stac-extensions.github.io/eo/v1.0.0/schema.json',
  'https://stac-extensions.github.io/projection/v1.0.0/schema.json',
  'https://stac-extensions.github.io/view/v1.0.0/schema.json',
  'https://stac-extensions.github.io/sat/v1.0.0/schema.json',
  'https://stac-extensions.github.io/scientific/v1.0.0/schema.json',
  'https://stac-extensions.github.io/datacube/v2.0.0/schema.json',
  'https://stac-extensions.github.io/item-assets/v1.0.0/schema.json',
  'https://stac-extensions.github.io/version/v1.0.0/schema.json',
  'https://stac-extensions.github.io/timestamps/v1.0.0/schema.json',
  'https://stac-extensions.github.io/label/v1.0.0/schema.json',
  'https://stac-extensions.github.io/pointcloud/v1.0.0/schema.json',
  'https://stac-extensions.github.io/sar/v1.0.0/schema.json',
  'https://stac-extensions.github.io/table/v1.2.0/schema.json',
  'https://stac-extensions.github.io/processing/v1.1.0/schema.json',
  'https://stac-extensions.github.io/raster/v1.1.0/schema.json',
  'https://stac-extensions.github.io/classification/v1.0.0/schema.json',
  'https://stac-extensions.github.io/file/v2.0.0/schema.json',
  'https://stac-extensions.github.io/alternate-assets/v1.1.0/schema.json'
]
