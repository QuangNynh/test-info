import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
  Menu,
  MenuItem
} from '@mui/material'
import { IconCode, IconDownload, IconMap2, IconTrash, IconVideo } from '@tabler/icons-react'
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
import React, { useRef, useEffect, useState } from 'react'
import { deleteItem } from 'api/items'

import BreadcrumbsLayout from 'layout/BreadcrumbsLayout'
import Pagination from 'components/Pagination'
import Table from 'components/Table'
import config from 'config'
import { getItem } from 'api/items'
import { requestDownloadItem } from 'api/download'
import useDebounce from 'hooks/useDebounce'
import { useDownload } from 'hooks/useDownload'
import { useLoading } from 'hooks/useLoading'
import { useNotification } from 'hooks/useNotification'
import { useSearchParams } from 'react-router-dom'
import useItems from './hooks/use-items'
import useCollections from './hooks/use-collections'
import SearchBar from './components/search-bar'
import MapDialog from './components/map-preview'
import VideoPreview from './components/video-preview'

const cachedTileServers = {}

const ItemsPage = () => {
  const [searchParams] = useSearchParams()
  const { items, totalItems, fetchItems, error, errorMessage } = useItems()
  const { collections, fetchCollections } = useCollections()
  const [collection, setCollection] = useState(searchParams.get('collection'))
  const [item, setItem] = useState(null)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [token, setToken] = useState('')
  const [open, setOpen] = useState(false)
  const [tileJSON, setTileJSON] = useState(null)
  const [info, setInfo] = useState(null)
  const [legendImageUrl, setLegendImageUrl] = useState('')
  const [labelUrl, setLabelUrl] = useState('')
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false)
  const [selectedItems, setSelectedItems] = useState([])
  const { startLoading, stopLoading } = useLoading()

  const videoPreviewRef = useRef(null)

  const notify = useNotification()

  useDebounce(() => fetchItems({ collection, limit, search, token }), [search, collection, limit], 500)

  useEffect(() => {
    fetchCollections()
  }, [])

  useEffect(() => {
    if (error) {
      notify({ type: 'error', message: 'Failed to fetch data' })
    }
  }, [error])

  const handleNextPage = () => {
    setToken(items.nextToken)
    fetchItems({ collection, limit, search, token: items.nextToken })
  }

  const handlePrevPage = () => {
    setToken(items.prevToken)
    fetchItems({ collection, limit, search, token: items.prevToken })
  }

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedItems(items.data.map((item) => item.id))
    } else {
      setSelectedItems([])
    }
  }

  const handleSelectItem = (itemId) => {
    const currentIndex = selectedItems.indexOf(itemId)
    const newSelectedItems = [...selectedItems]

    if (currentIndex === -1) {
      newSelectedItems.push(itemId)
    } else {
      newSelectedItems.splice(currentIndex, 1)
    }

    setSelectedItems(newSelectedItems)
  }

  async function checkFastestServer(urls) {
    const fetchRequests = urls.map((url) => fetch(`${url}`, { method: 'GET' }))
    const fastestResponse = await Promise.any(fetchRequests)
    return fastestResponse
  }

  async function getTileUrl(endPoint) {
    if (cachedTileServers[endPoint]) {
      return cachedTileServers[endPoint]
    }
    if (config.tileServerUrl.length === 1) {
      return config.tileServerUrl[0]
    }
    const tileServerUrls = config.tileServerUrl.map((url) => `${url}/wftile/ping?url=${endPoint}`)
    const fastestServer = await checkFastestServer(tileServerUrls)
    const tileServer = config.tileServerUrl.find((url) => fastestServer.url.includes(url))
    cachedTileServers[endPoint] = tileServer
    return tileServer
  }

  const handleOpenDialog = async (item) => {
    const s3Url = new URL(item.s3Link).origin

    try {
      let previewInfo = {}
      if (item.previewInfoHref) {
        const tileServer = await getTileUrl(s3Url)
        previewInfo = await (await fetch(item.previewInfoHref)).json()
        const item_json = await getItem(collection, item.id)
        const neededAssets = {}
        for (const key of Object.keys(previewInfo.assets)) {
          neededAssets[key] = item_json.assets[key]
        }
        item_json.assets = neededAssets

        const makeItemIdRes = await fetch(`${tileServer}/wftile/items`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            item: {
              body: item_json,
              item_metadata: previewInfo
            }
          })
        })

        const item_id = (await makeItemIdRes.json()).id

        const endpoint = `${tileServer}/wftile/tiles/WebMercatorQuad/{z}/{x}/{y}?item_id=${item_id}`
        previewInfo.assets = Object.keys(previewInfo.assets)
        previewInfo.tiles = [endpoint]
      }
      // eslint-disable-next-line no-unused-vars
      // const { bounds, minzoom, maxzoom, tile_format, ...anotherParams } = previewInfo

      previewInfo.item_id = item.id

      // Validate bbox before assigning
      if (item.bbox && Array.isArray(item.bbox) && item.bbox.length === 4) {
        const [minX, minY, maxX, maxY] = item.bbox
        if (!isNaN(minX) && !isNaN(minY) && !isNaN(maxX) && !isNaN(maxY)) {
          previewInfo.bounds = item.bbox
        } else {
          console.error('Invalid bbox values:', item.bbox)
          previewInfo.bounds = [-180, -85, 180, 85] // Default world bounds
        }
      } else {
        console.error('Invalid bbox format:', item.bbox)
        previewInfo.bounds = [-180, -85, 180, 85] // Default world bounds
      }

      setTileJSON(item.previewInfoHref)
      setInfo(previewInfo)
      setLegendImageUrl(item.legend)
      item.labels ? setLabelUrl(item.labels) : setLabelUrl('')
      setOpen(true)
    } catch (error) {
      console.log(error)
      notify({ type: 'error', message: 'Failed to fetch preview' })
    }
  }

  const { addNewTask } = useDownload()
  const handleDownload = async (item, type) => {
    const payload = {
      asset_href: item.thumbnail,
      type: type
    }
    const res = await requestDownloadItem(payload)
    addNewTask({
      id: res.task_id,
      outputPath: res.output_path,
      itemId: item.id,
      status: 'Running'
    })
  }

  const multiDownload = async (selectedItems, type) => {
    if (selectedItems.length === 0) {
      notify({ type: 'error', message: 'No items selected for download' })
      return
    }
    const confirm = window.confirm(`Are you sure you want to download ${selectedItems.length} item(s) as ${type}?`)
    if (!confirm) {
      console.log('Download canceled')
      return
    }
    try {
      startLoading('multiDownload')
      const payloads = selectedItems.map((itemId) => ({
        asset_href: items.data.find((item) => item.id === itemId).thumbnail,
        type: type
      }))

      try {
        const results = await Promise.all(payloads.map((payload) => requestDownloadItem(payload)))

        results.flat().forEach((task) => {
          addNewTask({
            id: task.task_id,
            outputPath: task.output_path,
            itemId: task.item_id,
            status: 'Running'
          })
        })

        notify({
          type: 'success',
          message: `${selectedItems.length} item(s) download started successfully`
        })
      } catch (error) {
        notify({
          type: 'error',
          message: `Download failed: ${error.message || error}`
        })
      }
    } catch (error) {
      console.error('Failed to download items:', error)
      notify({ type: 'error', message: 'Failed to download items' })
    } finally {
      stopLoading('multiDownload')
    }
    setSelectedItems([])
  }

  const multiDelete = async (selectedItems) => {
    try {
      startLoading('multiDelete')
      // Create array of delete promises for all selected items
      const deletePromises = selectedItems.map((itemId) => deleteItem(collection, itemId))

      // Execute all delete requests in parallel
      await Promise.all(deletePromises)

      notify({ type: 'success', message: 'Items deleted successfully' })
      fetchItems({ collection, limit, search, token })
      setSelectedItems([])
    } catch (error) {
      console.error('Failed to delete items:', error)
      notify({ type: 'error', message: 'Failed to delete items' })
    } finally {
      stopLoading('multiDelete')
      setDeleteDialogVisible(false)
    }
  }

  const handleClickOpenVideo = (row) => {
    if (row.videoPreviewHref && videoPreviewRef.current) {
      videoPreviewRef.current.open(row)
    } else {
      notify({ type: 'error', message: 'No video preview available' })
    }
  }

  const columns = [
    {
      id: 'select',
      label: (
        <Checkbox
          onChange={handleSelectAll}
          indeterminate={selectedItems.length > 0 && selectedItems.length < items.data.length}
          checked={selectedItems.length > 0 && selectedItems.length === items.data.length}
        />
      ),
      align: 'center',
      customRender: (value, row) => (
        <Checkbox checked={selectedItems.includes(row.id)} onChange={() => handleSelectItem(row.id)} onClick={(e) => e.stopPropagation()} />
      )
    },
    {
      id: 'thumbnail',
      label: 'Thumbnail',
      align: 'center',
      customRender: (value) =>
        value ? (
          <Box
            component="img"
            sx={{
              maxHeight: 40,
              maxWidth: 100
            }}
            alt="Thumbnail"
            src={value}
          />
        ) : null
    },
    { id: 'id', label: 'Image Id', align: 'center' },
    { id: 'acquired', label: 'Acquired', align: 'center' },
    {
      id: 'actions',
      label: 'Actions',
      align: 'center',
      customRender: (value, row) => (
        <ActionButtons
          row={row}
          value={value}
          viewStacItem={() => window.open(row.link, '_blank')}
          handleClickOpen={() => handleOpenDialog(row)}
          handleDeleteItem={() => {
            handleSelectItem(row.id)
            setDeleteDialogVisible(true)
          }}
          handleDownload={handleDownload}
          handleClickOpenVideo={() => handleClickOpenVideo(row)}
        />
      )
    }
  ]

  return (
    <BreadcrumbsLayout sx={{ display: 'flex', flexDirection: 'column' }}>
      <SearchBar
        selectedItems={selectedItems}
        collection={collection}
        setCollection={setCollection}
        collections={collections}
        search={search}
        setSearch={setSearch}
        multiDownload={multiDownload}
        multiDelete={multiDelete}
        setDeleteDialogVisible={setDeleteDialogVisible}
      />

      <Box flexGrow={1} my={2} height={'50vh'}>
        <Table columns={columns} rows={items.data} errorMessage={errorMessage} showSelection />
      </Box>

      <Box display={'flex'} justifyContent={'center'}>
        <Pagination
          setLimit={setLimit}
          totalItems={totalItems}
          rowsPerPage={limit}
          prev={handlePrevPage}
          next={handleNextPage}
          items={items}
        />
      </Box>

      <MapDialog
        open={open}
        handleClose={() => setOpen(false)}
        tileJSON={tileJSON}
        info={info}
        legendImageUrl={legendImageUrl}
        labelUrl={labelUrl}
      />

      <VideoPreview ref={videoPreviewRef} />

      <Dialog
        open={deleteDialogVisible}
        onClose={() => setDeleteDialogVisible(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{selectedItems.length > 0 ? 'Delete Items' : 'Delete Item'}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete
            <Typography variant="h6" component="span">
              {selectedItems.length > 0 ? ` ${selectedItems.length} selected item(s)?` : ` ${item}?`}
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogVisible(false)} variant="outlined">
            Cancel
          </Button>
          <Button onClick={() => multiDelete(selectedItems)} autoFocus variant="contained">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </BreadcrumbsLayout>
  )
}

const ActionButtons = ({ row, value, viewStacItem, handleClickOpen, handleDeleteItem, handleDownload, handleClickOpenVideo }) => {
  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const actions = [
    { tooltip: 'View on Map', icon: <IconMap2 size={18} />, onClick: () => handleClickOpen(), visible: true },
    {
      tooltip: 'View Video',
      icon: <IconVideo size={18} />,
      onClick: () => handleClickOpenVideo(),
      visible: row.videoPreviewHref.length > 0
    },
    { tooltip: 'View STAC Item', icon: <IconCode size={18} />, onClick: (value) => viewStacItem(value), visible: true },
    { tooltip: 'Delete', icon: <IconTrash size={18} color="red" />, onClick: (value) => handleDeleteItem(value), visible: true }
  ]

  return (
    <Box sx={{ display: 'flex', flexWrap: 'nowrap', justifyContent: 'center' }}>
      <IconButton size="small" onClick={handleClick}>
        <IconDownload size={18} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: {
            'aria-labelledby': 'basic-button'
          }
        }}
      >
        <MenuItem onClick={() => handleDownload(row, 'raw')}>Raw</MenuItem>
        <MenuItem onClick={() => handleDownload(row, 'jp2')}>JP2</MenuItem>
      </Menu>
      {actions
        .filter((action) => action.visible)
        .map((action, index) => (
          <Tooltip title={action.tooltip} key={index}>
            <IconButton size="small" onClick={() => action.onClick(value)} color={action.color}>
              {action.icon}
            </IconButton>
          </Tooltip>
        ))}
    </Box>
  )
}

export default ItemsPage
