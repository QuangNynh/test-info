# LiDAR Data Collection

_**LiDAR** is included in specified data handling by Cube, please check on **Data Transfer** section to see more details._

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | LiDAR Data Collection     |
|**Collection ID**              | lidar                         |
|**Sensor Type**                | Aerial                       |
|**Supported File Extension(s)**| .tif, .laz, .las                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Digital Elevation Model (DEM)             | Processed LiDAR DEM files                         |
|Point Cloud             | 3d point cloud data                         |

## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Specific Data Format**                      | *.tif, *.laz, *.las      |
|**Data Transfer Method**              | Upload                         |
|**Specific Naming Method**                | **Yes**                       |
|**Naming Method**| **YYYYMMDD_LIDAR_XXX(Resolution in cm)_(up to 10 characters without any spaces)** <br>Example:<br>20250728_LIDAR_005_Flight5_6 > The user uploads a 5 cm lidar data, acquired on Jul 28, 2025 and adds ‘Flight5_6’ as additional information                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_.tif | .tif | Yes | Image data | Image file |
| *_.laz /*_.las | .laz/.las | Yes | Point cloud data | Will not be available via search in Cube's Explorer |