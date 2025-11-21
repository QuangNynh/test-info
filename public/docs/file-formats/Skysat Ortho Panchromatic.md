# Skysat Ortho Panchromatic

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | SkySat Ortho Panchromatic     |
|**Collection ID**              | planet-skysat-panchromatic                         |
|**Sensor Type**                | Optical                       |
|**Supported File Extension(s)**| .json, .tif, .txt                          |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
| Panchromatic              | 1-band Panchromatic (DN) image <br> Orthorectified, radiometrically correct, panchromatic (PAN)  |


## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | API Download, Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_ortho_panchromatic.tif | GeoTIFF | Yes | Image | Image file |
| *_metadata.json | GeoJSON | Yes | Keyfile name | Metadata |
 *_panchromatic_udm.tif | Unusable Data Mask (UDM) | No |  |  |