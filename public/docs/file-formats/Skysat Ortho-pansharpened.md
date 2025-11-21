# Skysat Ortho-pansharpened

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | SkySat Ortho-pansharpened      |
|**Collection ID**              | planet-skysat-pansharpened_udm2                         |
|**Sensor Type**                | Optical                       |
|**Supported File Extension(s)**| .json, .tif, .txt                          |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
| Ortho-pansharpened              | 4 Band (Blue, Green, Red, NIR) <br> Orthorectified, pansharpened 4-band BGRN Imagery  |


## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | API Download, Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *pansharpened.tif | TIF | Yes | Image | Image file |
| *_metadata.json | GeoJSON | Yes | Keyfile name | Metadata |
 *_UDM.tif | Unusable Data Mask (UDM) | No |  |  |
| *_UDM2.tif | Usable Data Mask (UDM) | No |  |  |