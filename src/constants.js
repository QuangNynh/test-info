export const itemsPerPage = [
  {
    value: 10,
    lable: '10'
  },
  {
    value: 20,
    lable: '20'
  },
  {
    value: 50,
    lable: '50'
  },
  {
    value: -1,
    lable: 'All'
  }
]

export const provider = {
  EOF: 'eof'
}

export const awsS3Regions = [
  { code: 'us-east-2', name: 'US East (Ohio)' },
  { code: 'us-east-1', name: 'US East (N. Virginia)' },
  { code: 'us-west-1', name: 'US West (N. California)' },
  { code: 'us-west-2', name: 'US West (Oregon)' },
  { code: 'af-south-1', name: 'Africa (Cape Town)' },
  { code: 'ap-east-1', name: 'Asia Pacific (Hong Kong)' },
  { code: 'ap-south-2', name: 'Asia Pacific (Hyderabad)' },
  { code: 'ap-southeast-3', name: 'Asia Pacific (Jakarta)' },
  { code: 'ap-southeast-4', name: 'Asia Pacific (Melbourne)' },
  { code: 'ap-south-1', name: 'Asia Pacific (Mumbai)' },
  { code: 'ap-northeast-3', name: 'Asia Pacific (Osaka)' },
  { code: 'ap-northeast-2', name: 'Asia Pacific (Seoul)' },
  { code: 'ap-southeast-1', name: 'Asia Pacific (Singapore)' },
  { code: 'ap-southeast-2', name: 'Asia Pacific (Sydney)' },
  { code: 'ap-northeast-1', name: 'Asia Pacific (Tokyo)' },
  { code: 'ca-central-1', name: 'Canada (Central)' },
  { code: 'ca-west-1', name: 'Canada West (Calgary)' },
  { code: 'eu-central-1', name: 'Europe (Frankfurt)' },
  { code: 'eu-west-1', name: 'Europe (Ireland)' },
  { code: 'eu-west-2', name: 'Europe (London)' },
  { code: 'eu-south-1', name: 'Europe (Milan)' },
  { code: 'eu-west-3', name: 'Europe (Paris)' },
  { code: 'eu-south-2', name: 'Europe (Spain)' },
  { code: 'eu-north-1', name: 'Europe (Stockholm)' },
  { code: 'eu-central-2', name: 'Europe (Zurich)' },
  { code: 'il-central-1', name: 'Israel (Tel Aviv)' },
  { code: 'me-south-1', name: 'Middle East (Bahrain)' },
  { code: 'me-central-1', name: 'Middle East (UAE)' },
  { code: 'sa-east-1', name: 'South America (São Paulo)' },
  { code: 'us-gov-east-1', name: 'AWS GovCloud (US-East)' },
  { code: 'us-gov-west-1', name: 'AWS GovCloud (US-West)' }
]

export const storageTypes = [
  {
    code: 'aws_s3',
    name: 'AWS S3'
  },
  {
    code: 'google_storage',
    name: 'Google Storage Service'
  }
]

export const googleStorageRegions = [
  { code: 'NORTHAMERICA-NORTHEAST1', name: 'Montréal' },
  { code: 'NORTHAMERICA-NORTHEAST2', name: 'Toronto' },
  { code: 'US-CENTRAL1', name: 'Iowa' },
  { code: 'US-EAST1', name: 'South Carolina' },
  { code: 'US-EAST4', name: 'Northern Virginia' },
  { code: 'US-EAST5', name: 'Columbus' },
  { code: 'US-SOUTH1', name: 'Dallas' },
  { code: 'US-WEST1', name: 'Oregon' },
  { code: 'US-WEST2', name: 'Los Angeles' },
  { code: 'US-WEST3', name: 'Salt Lake City' },
  { code: 'US-WEST4', name: 'Las Vegas' },
  { code: 'SOUTHAMERICA-EAST1', name: 'São Paulo' },
  { code: 'SOUTHAMERICA-WEST1', name: 'Santiago' },
  { code: 'EUROPE-CENTRAL2', name: 'Warsaw' },
  { code: 'EUROPE-NORTH1', name: 'Finland' },
  { code: 'EUROPE-SOUTHWEST1', name: 'Madrid' },
  { code: 'EUROPE-WEST1', name: 'Belgium' },
  { code: 'EUROPE-WEST2', name: 'London' },
  { code: 'EUROPE-WEST3', name: 'Frankfurt' },
  { code: 'EUROPE-WEST4', name: 'Netherlands' },
  { code: 'EUROPE-WEST6', name: 'Zürich' },
  { code: 'EUROPE-WEST8', name: 'Milan' },
  { code: 'EUROPE-WEST9', name: 'Paris' },
  { code: 'EUROPE-WEST10', name: 'Berlin' },
  { code: 'EUROPE-WEST12', name: 'Turin' },
  { code: 'ASIA-EAST1', name: 'Taiwan' },
  { code: 'ASIA-EAST2', name: 'Hong Kong' },
  { code: 'ASIA-NORTHEAST1', name: 'Tokyo' },
  { code: 'ASIA-NORTHEAST2', name: 'Osaka' },
  { code: 'ASIA-NORTHEAST3', name: 'Seoul' },
  { code: 'ASIA-SOUTHEAST1', name: 'Singapore' },
  { code: 'ASIA-SOUTH1', name: 'Mumbai' },
  { code: 'ASIA-SOUTH2', name: 'Delhi' },
  { code: 'ASIA-SOUTHEAST2', name: 'Jakarta' },
  { code: 'ME-CENTRAL1', name: 'Doha' },
  { code: 'ME-CENTRAL2', name: 'Dammam, Saudi Arabia' },
  { code: 'ME-WEST1', name: 'Tel Aviv' },
  { code: 'AUSTRALIA-SOUTHEAST1', name: 'Sydney' },
  { code: 'AUSTRALIA-SOUTHEAST2', name: 'Melbourne' },
  { code: 'AFRICA-SOUTH1', name: 'Johannesburg' }
]

export const stacExtensions = [
  {
    name: 'eo',
    fullName: 'Electro-Optical',
    url: 'https://stac-extensions.github.io/eo/v1.0.0/schema.json'
  },
  {
    name: 'projection',
    fullName: 'Projection',
    url: 'https://stac-extensions.github.io/projection/v1.0.0/schema.json'
  },
  {
    name: 'view',
    fullName: 'View',
    url: 'https://stac-extensions.github.io/view/v1.0.0/schema.json'
  },
  {
    name: 'sat',
    fullName: 'Satellite',
    url: 'https://stac-extensions.github.io/sat/v1.0.0/schema.json'
  },
  {
    name: 'scientific',
    fullName: 'Scientific',
    url: 'https://stac-extensions.github.io/scientific/v1.0.0/schema.json'
  },
  {
    name: 'datacube',
    fullName: 'Datacube',
    url: 'https://stac-extensions.github.io/datacube/v2.0.0/schema.json'
  },
  {
    name: 'item-assets',
    fullName: 'Item Assets',
    url: 'https://stac-extensions.github.io/item-assets/v1.0.0/schema.json'
  },
  {
    name: 'version',
    fullName: 'Version',
    url: 'https://stac-extensions.github.io/version/v1.0.0/schema.json'
  },
  {
    name: 'timestamps',
    fullName: 'Timestamps',
    url: 'https://stac-extensions.github.io/timestamps/v1.0.0/schema.json'
  },
  {
    name: 'label',
    fullName: 'Label',
    url: 'https://stac-extensions.github.io/label/v1.0.0/schema.json'
  },
  {
    name: 'pointcloud',
    fullName: 'Point Cloud',
    url: 'https://stac-extensions.github.io/pointcloud/v1.0.0/schema.json'
  },
  {
    name: 'sar',
    fullName: 'Synthetic Aperture Radar',
    url: 'https://stac-extensions.github.io/sar/v1.0.0/schema.json'
  },
  {
    name: 'table',
    fullName: 'Table',
    url: 'https://stac-extensions.github.io/table/v1.2.0/schema.json'
  },
  {
    name: 'processing',
    fullName: 'Processing',
    url: 'https://stac-extensions.github.io/processing/v1.1.0/schema.json'
  },
  {
    name: 'raster',
    fullName: 'Raster',
    url: 'https://stac-extensions.github.io/raster/v1.1.0/schema.json'
  },
  {
    name: 'classification',
    fullName: 'Classification',
    url: 'https://stac-extensions.github.io/classification/v1.0.0/schema.json'
  },
  {
    name: 'file',
    fullName: 'File',
    url: 'https://stac-extensions.github.io/file/v2.0.0/schema.json'
  },
  {
    name: 'alternate-assets',
    fullName: 'Alternate Assets',
    url: 'https://stac-extensions.github.io/alternate-assets/v1.1.0/schema.json'
  }
]

export const ITEMS_PER_PAGE = 100

export const ParameterType = {
  TEXT: 'text',
  DATE: 'date',
  STORAGE: 'storage',
  AOI: 'aoi',
  JSON: 'json',
  LIST: 'list',
  DATASOURCE: 'datasource',
  SELECT: 'select',
  S3_CONFIG: 's3_config',
  ROLODEX_COLLECTION: 'rolodex_collection'
}
