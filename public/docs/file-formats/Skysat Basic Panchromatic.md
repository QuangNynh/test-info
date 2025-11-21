# Skysat Basic Panchromatic

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | SkySat Basic Panchromatic      |
|**Collection ID**              | planet-skysat-basic_panchromatic                 |
|**Sensor Type**                | Optical                       |
|**Supported File Extension(s)**| .json, .tif, .txt                          |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
| Panchromatic              | 1-band Panchromatic (DN) image <br> Non-orthorectified, radiometrically corrected, panchromatic (PAN)  |


## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | API Download, Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_basic_panchromatic.tif | TIF | Yes | Image | Image file |
| *_metadata.json | GeoJSON | Yes | Keyfile name | Metadata |
| *_basic_panchromatic.RPC | RPC data | Yes | Text | Text file of Rational Polynomial Coefficients |