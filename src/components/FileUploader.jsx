import { Dashboard } from '@uppy/react'
import { useUppy } from 'contexts/UppyContext'

import '@uppy/core/dist/style.min.css'
import '@uppy/dashboard/dist/style.min.css'

export default function FileUploader(props) {
  const uppy = useUppy()
  return <Dashboard {...props} uppy={uppy} id="dashboard" plugins={['AwsS3']} />
}
