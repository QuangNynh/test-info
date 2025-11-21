import { uploadAoi } from 'api/aoi'
import { useAOIContext } from 'contexts/AOIContext'
import { useNotification } from 'hooks/useNotification'
import { MapModule } from 'modules/MapModule'
import React from 'react'

const DropZone = ({ children }) => {
  const [isDragging, setIsDragging] = React.useState(false)
  const dragCounter = React.useRef(0)
  const notify = useNotification()
  const accepts = ['.zip', '.geojson', '.kml', '.gml', '.shp', '.shx', '.prj', '.dbf', '.cpg']
  const shpAccepts = ['.shp', '.shx', '.prj', '.dbf', '.cpg']
  const { triggerRefetch } = useAOIContext()

  function dragEnterHandler(event) {
    event.preventDefault()
    dragCounter.current += 1
    setIsDragging(true)
  }

  function dragLeaveHandler(event) {
    event.preventDefault()
    dragCounter.current -= 1
    if (dragCounter.current === 0) {
      setIsDragging(false)
    }
  }

  function dragOverHandler(event) {
    event.preventDefault()
  }

  function removeExtension(fileName) {
    const lastDotIndex = fileName.lastIndexOf('.')
    if (lastDotIndex !== -1) {
      return fileName.substring(0, lastDotIndex)
    }
    return fileName
  }

  function getFileExtension(fileName) {
    const lastDotIndex = fileName.lastIndexOf('.')
    if (lastDotIndex !== -1) {
      return fileName.substring(lastDotIndex + 1)
    }
    return ''
  }

  async function dropHandler(event) {
    event.preventDefault()
    setIsDragging(false)
    dragCounter.current = 0

    let isShpFile = false

    let files = []
    if (event.dataTransfer.items) {
      files = [...event.dataTransfer.items].filter((item) => item.kind === 'file').map((item) => item.getAsFile())
    } else {
      files = [...event.dataTransfer.files]
    }

    for (const file of files) {
      const extension = getFileExtension(file.name)
      if (!accepts.includes(`.${extension}`)) {
        notify({ type: 'error', message: `File type is not supported` })
        return
      }
      if (shpAccepts.includes(`.${extension}`)) {
        isShpFile = true
      }
    }

    const uniqueFileNames = new Set(files.map((file) => removeExtension(file.name)))

    if (uniqueFileNames.size > 1) {
      notify({ type: 'error', message: 'Only one file can be uploaded at a time' })
      return
    }

    if (isShpFile && files.length < 4) {
      notify({ type: 'error', message: 'Shapefile must contain files: .shp, .shx, .prj, .dbf, .cpg' })
      return
    }

    if (files.length > 1 && !isShpFile) {
      notify({ type: 'error', message: 'Only one file can be uploaded at a time' })
      return
    }

    const formData = new FormData()
    if (files.length > 1) {
      files.forEach((file) => {
        formData.append(getFileExtension(file.name), file)
      })
      formData.append('type', 'shp')
      formData.append('name', removeExtension(files[0].name))
      const res = await uploadAoi(formData)
      triggerRefetch(res.id)
      MapModule.viewGeoJson(res.geojson)
      notify({ type: 'success', message: 'File uploaded successfully' })
    } else {
      const file = files[0]
      formData.append(getFileExtension(file.name), file)
      formData.append('type', getFileExtension(file.name))
      formData.append('name', removeExtension(file.name))
      const res = await uploadAoi(formData)
      triggerRefetch(res.id)
      MapModule.viewGeoJson(res.geojson)
      notify({ type: 'success', message: 'File uploaded successfully' })
    }
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        outline: isDragging ? '1px dashed #007bff' : 'none',
        transition: 'all 0.3s ease-in-out'
      }}
      id="drop-zone"
      onDrop={dropHandler}
      onDragOver={dragOverHandler}
      onDragEnter={dragEnterHandler}
      onDragLeave={dragLeaveHandler}
    >
      {isDragging && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(190, 249, 117, 0.2)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1001
          }}
        ></div>
      )}
      {children}
    </div>
  )
}

export default DropZone
