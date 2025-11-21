import { useLoading } from 'hooks/useLoading'
import { useState } from 'react'
import { getItems } from 'api/items'
import { formatDateTime } from 'utils/datetime'
import config from 'config'

const useItems = () => {
  const [items, setItems] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [error, setError] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)
  const { startLoading, stopLoading } = useLoading()

  const fetchItems = async ({ collection, limit, search, token }) => {
    try {
      setError(null)
      setItems([])
      if (!collection) {
        setErrorMessage('Please select a collection')
        return
      }
      startLoading('fetchItems')
      setErrorMessage(null)
      const data = await getItems({ collection, limit, search, token })
      const formattedItems = data.features.map((item, index) => {
        return {
          select: false,
          index: index + 1,
          thumbnail: Object.values(item.assets).find((asset) => asset.roles?.includes('thumbnail') || asset.roles?.includes('overview'))
            ?.href,
          acquired: formatDateTime(item.properties.datetime),
          id: item.id,
          link: `${config.authUrl}${config.basename}/api/v1/collections/${collection}/items/${item.id}?auth_token=${localStorage.getItem('access_token')}`,
          previewInfoHref: Object.values(item.assets).find((asset) => asset.roles?.includes('tiles'))?.href,
          labels: Object.values(item.assets)
            .filter((asset) => asset.roles?.includes('label_preview'))
            ?.map((asset) => asset.href),
          legend: Object.values(item.assets).find((asset) => asset.roles?.includes('legend'))?.href,
          s3Link: Object.values(item.assets).find((asset) => asset.roles?.includes('data'))?.href,
          firstHrefAsset: Object.values(item.assets)[0]?.href,
          bbox: item.bbox,
          videoPreviewHref: Object.values(item.assets)
            .filter((asset) => asset.roles?.includes('video_preview'))
            ?.map((asset) => asset.href)
        }
      })
      setItems({
        data: formattedItems,
        nextToken: data.links.find((link) => link.rel === 'next')?.body?.token || '',
        prevToken: data.links.find((link) => link.rel === 'previous')?.body?.token || ''
      })
      setTotalItems(data.context?.matched || 0)
    } catch (err) {
      console.log(err)
      setError(err)
    } finally {
      stopLoading('fetchItems')
    }
  }

  return { items, totalItems, fetchItems, error, errorMessage }
}

export default useItems
