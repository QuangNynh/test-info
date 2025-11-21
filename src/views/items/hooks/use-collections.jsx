import { useLoading } from 'hooks/useLoading'
import { useState } from 'react'
import { getStacCollections } from 'api/collections'

const useCollections = () => {
  const [collections, setCollections] = useState([])
  const { startLoading, stopLoading } = useLoading()

  const fetchCollections = async () => {
    try {
      startLoading('fetchItems')
      const data = await getStacCollections()
      setCollections(data.collections)
    } catch (error) {
      console.error('Failed to fetch collections:', error)
    } finally {
      stopLoading('fetchItems')
    }
  }

  return { collections, fetchCollections }
}

export default useCollections
