# ICEYE Spotlight

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | Iceye Spotlight SAR Imagery      |
|**Collection ID**              | iceye-spotlight                         |
|**Sensor Type**                | SAR                       |
|**Supported File Extension(s)**| .tif, .xml, .kml, .png                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Spotlight (SLH) GRD              | 	1 m, multi-look processed and projected to the ground range, amplitude images.                         |
|Spotlight Extended Area (SLEA) GRD              | 	1 m, multi-look processed and projected to the ground range, amplitude images.                         |
|Spotlight Fine (SLF) GRD              | 	0.5 m, multi-look processed and projected to the ground range, amplitude images.                        |


## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | Folder Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_SLEA_XXX.tif | .tif | Yes | Image | GRD files |
| *_SLEA_XXX.xml | .xml | Yes | Metadata | GRD files |
| *_QUICKLOOK_SLEA_XXX.kml | .kml | No | Quicklook vector | Shapefile |
| *_QUICKLOOK_SLEA_XXX.png/.tif | .png or .tif | No | Thumbnail |  |
| *_SLEA_XXX.h5 | .h5 | No | Image | SLC files |
| *_SLEA_XXX.xml | .xml | No | Metadata | SLC files |