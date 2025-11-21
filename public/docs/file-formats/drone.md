# Drone

_**Drone** is included in specified data handling by Cube, please check on **Data Transfer** section to see more details._

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | Drone Imagery Collection      |
|**Collection ID**              | drone                         |
|**Sensor Type**                | Optical                       |
|**Supported File Extension(s)**| tif                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Orthomosaic image (3 or 4 bands)              | Orthorectified, mosaic drone data                         |

## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Specific Data Format**                      | *.tif      |
|**Data Transfer Method**              | Upload                         |
|**Specific Naming Method**                | **Yes**                       |
|**Naming Method**| **YYYYMMDD_DRONE_XXX(Resolution in cm)_(up to 10 characters without any space)** <br>Example: <br>20250731_DRONE_015_acehbesar > The user uploads a 15 cm orthomosaic drone data, acquired on Jul 31, 2025 and adds ‘aceh besar’ as additional information                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_.tif | .tif | Yes | Image data | Image file |