# ICEYE Scan

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | Iceye Scan SAR Imagery      |
|**Collection ID**              | iceye-scan                         |
|**Sensor Type**                | SAR                       |
|**Supported File Extension(s)**| .tif, .xml, .kml, .png                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Ground Range Detected (GRD)              | 	<15 m, Multi-look processed and projected to the ground range, amplitude images.                         |


## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_SC_XXX.tif | .tif | Yes | Image | Image files |
| *_SC_XXX.xml | .xml | Yes | Metadata |  |
| *_QUICKLOOK_SC_XXX.kml | .kml | No | Quicklook vector | Shapefile |
| *_QUICKLOOK_SC_XXX.png | .png | No | Thumbnail |  |