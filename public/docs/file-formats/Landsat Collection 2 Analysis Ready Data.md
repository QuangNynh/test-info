# Landsat Collection 2 Analysis Ready Data

## Collection Specification
|                               |                               |
| ------------------------------| ----------------------------- |
|**Title**                      | Landsat Collection 2 U.S. Analysis Ready Data      |
|**Collection ID**              | landsat                         |
|**Sensor Type**                | optical                       |
|**Supported File Extension(s)**| .tif, .xml, .txt                           |

## Data product name and descriptions
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Product**                      | **Description**      |
|Landsat C2              | 	Surface Reflectance Coastal Aerosol <br> Surface Reflectance Blue <br> Surface Reflectance Green <br> Surface Reflectance Red <br> Surface Reflectance Near Infrared <br> Surface Reflectance Short Wave Infrared I <br> Surface Reflectance Short Wave Infrared II <br> Surface Temperature from Thermal Infrared I & II <br> Sensor Zenith <br> Solar Zenith <br> Cirrus Confidence                         |



## Data transfer
|                               |                               |
| ------------------------------| ----------------------------- |
|**Data Transfer Method**              | API (Browser), Upload                         |
|**Specific Naming Method**                | **No**                       |
|**Naming Method**| -                          |

## Distribution Disk Files
| **File Name** | **File Type** | **Required** | **Contents** | **Details** |
|----------|-----------|----------|----------|---------|
| *_MTL.txt or *_MTL.xml | .Text | Yes | Keyfile name | |
| *_TIF | GeoTIFF | Yes | TIFF image file | Image file |
| *_ANG.txt | ASCII | No | Angle-coefficent file that provides model coefficients of the sensor-viewing angle |  |
