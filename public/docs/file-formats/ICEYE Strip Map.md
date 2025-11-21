# ICEYE Strip Map

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | Iceye Strip Map SAR Imagery      |
|**Collection ID**              | iceye-strip                         |
|**Sensor Type**                | SAR                       |
|**Supported File Extension(s)**| .tif, .xml, .kml, .png                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Stripmap (SM) GRD              | 	3 m, multi-look processed and projected to the ground range, amplitude images.                         |



## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_SM_XXX.tif | .tif | Yes | Image | GRD files |
| *_SM_XXX.xml | .xml | Yes | Metadata | GRD files |
| *_QUICKLOOK_SM_XXX.kml | .kml | No | Quicklook vector | Shapefile |
| *_QUICKLOOK_SM_XXX.png/.tif | .png or .tif | No | Thumbnail |  |
| *_SM_XXX.h5 | .h5 | No | Image | SLC files |
| *_SM_XXX.xml | .xml | No | Metadata | SLC files |