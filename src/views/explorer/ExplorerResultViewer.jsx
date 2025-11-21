import { ArrowBack, CalendarTodayOutlined, CloudOutlined, Collections, Download, SatelliteAltOutlined } from '@mui/icons-material'
import { Box, Stack } from '@mui/system'
import {
  Button,
  Checkbox,
  Collapse,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Switch
} from '@mui/material'
import { ExpandLess, ExpandMore } from '@mui/icons-material'
import { IconCrosshair, IconInfoCircle, IconPhoto, IconX } from '@tabler/icons-react'
import { createRef, forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react'

import { LoadingButton } from '@mui/lab'
import { MapModule } from 'modules/MapModule'
import PerfectScrollbar from 'react-perfect-scrollbar'
import PropTypes from 'prop-types'
import dayjs from 'dayjs'
import { getStorages } from 'api/cloud_storages'
import { requestDownloadItem } from 'api/download'
import { requestDownloadTask } from 'api/download'
import { useDownload } from 'hooks/useDownload'
import { useLoading } from 'hooks/useLoading'
import { useNotification } from 'hooks/useNotification'

const ItemViewer = ({ items, itemId, selected, onSelected, onHighlighted }) => {
  const item = items[itemId]
  let thumbnailUrl = null
  if (item.links) {
    thumbnailUrl = item.links.find((l) => l.rel === 'thumbnail')?.href
  }
  if (thumbnailUrl == null && item.assets) {
    thumbnailUrl = Object.values(item.assets).find((asset) => asset.roles.includes('overview'))?.href
  }

  const isChecked = !!selected[itemId]

  const dateTimeText = dayjs(item.properties.datetime).format('MMM DD, YYYY')

  function handleOnClick() {
    onSelected(selected[itemId] ? { ...selected, [itemId]: false } : { ...selected, [itemId]: true })
  }

  return (
    <>
      <ListItemButton
        sx={{ pl: 4 }}
        alignItems="flex-start"
        onMouseEnter={() => {
          onHighlighted(itemId)
        }}
        onMouseLeave={() => {
          onHighlighted(null)
        }}
        onClick={handleOnClick}
      >
        <ListItemIcon>
          <Checkbox checked={isChecked} edge="start" tabIndex={-1} disableRipple inputProps={{ 'aria-label': 'controlled' }} />
        </ListItemIcon>
        <ListItemAvatar>
          <Box
            sx={{
              position: 'relative',
              height: '40px',
              width: '40px',
              '&:hover .zoom-btn': { display: 'flex' }
            }}
          >
            <img src={thumbnailUrl} loading="lazy" style={{ height: '100%', width: '100%', objectFit: 'contain' }} />
            <Box
              className="zoom-btn"
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                height: '100%',
                width: '100%',
                bgcolor: 'rgba(0, 0, 0, 0.3)',
                display: 'none',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
                transition: '0.2s'
              }}
              onClick={(e) => {
                e.stopPropagation()
                MapModule.zoomTo(item.bbox)
              }}
            >
              <IconCrosshair size={20} color="white" />
            </Box>
          </Box>
        </ListItemAvatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ListItemText sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} primary={item.id} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Collections fontSize="x-small" sx={{ mr: 0.5 }} />
              <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 'bold' }}>{item.collection}</Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CalendarTodayOutlined fontSize="x-small" sx={{ mr: 0.5 }} />
              <Box sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dateTimeText}</Box>

              {'eo:cloud_cover' in item.properties && (
                <>
                  <CloudOutlined fontSize="x-small" sx={{ mr: 0.5 }} />
                  <Box>{item.properties['eo:cloud_cover'].toFixed(2)}%</Box>
                </>
              )}

              {'sat:orbit_state' in item.properties && (
                <>
                  <SatelliteAltOutlined fontSize="x-small" sx={{ mr: 0.5 }} />
                  <Box>{item.properties['sat:orbit_state'].toUpperCase()}</Box>
                </>
              )}
            </Box>
          </Box>
        </Box>
      </ListItemButton>
      <Divider component="li" />
    </>
  )
}

ItemViewer.propTypes = {
  items: PropTypes.object,
  itemId: PropTypes.string,
  selected: PropTypes.object,
  onSelected: PropTypes.func,
  onHighlighted: PropTypes.func
}

const SpatialGroupViewer = ({ items, spatialGroup, selected, onSelected, onHighlighted }) => {
  const [open, setOpen] = useState(false)

  const isChecked = spatialGroup.items.every((itemId) => selected[itemId])

  const totalItems = spatialGroup.items.length

  function handleOnClick(e) {
    e.stopPropagation()

    onSelected(
      isChecked
        ? { ...selected, ...spatialGroup.items.reduce((acc, itemId) => ({ ...acc, [itemId]: false }), {}) }
        : { ...selected, ...spatialGroup.items.reduce((acc, itemId) => ({ ...acc, [itemId]: true }), {}) }
    )
  }

  return (
    <>
      <ListItemButton sx={{ pl: 3 }} onClick={() => setOpen(!open)}>
        <ListItemIcon>
          <Checkbox checked={isChecked} edge="start" disableRipple inputProps={{ 'aria-label': 'controlled' }} onClick={handleOnClick} />
        </ListItemIcon>
        <ListItemText primary={`${spatialGroup.name} (${totalItems})`} />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Divider component="li" />
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {spatialGroup.items.map((itemId) => (
            <ItemViewer
              key={itemId}
              items={items}
              itemId={itemId}
              selected={selected}
              onSelected={onSelected}
              onHighlighted={onHighlighted}
            />
          ))}
        </List>
      </Collapse>
    </>
  )
}

SpatialGroupViewer.propTypes = {
  items: PropTypes.object,
  spatialGroup: PropTypes.object,
  selected: PropTypes.object,
  onSelected: PropTypes.func,
  onHighlighted: PropTypes.func
}

const TemporalGroupViewer = forwardRef(({ items, temporalGroup, selected, onSelected, onHighlighted }, ref) => {
  const [open, setOpen] = useState(false)
  const itemRef = useRef()
  useImperativeHandle(ref, () => ({
    open: (value) => setOpen(value),
    itemRef
  }))

  const isChecked = temporalGroup.spatial_groups.every((spatialGroup) => spatialGroup.items.every((itemId) => selected[itemId]))

  const totalItems = temporalGroup.spatial_groups.reduce((acc, spatialGroup) => acc + spatialGroup.items.length, 0)

  function handleOnClick(e) {
    e.stopPropagation()
    onSelected(
      isChecked
        ? {
            ...selected,
            ...temporalGroup.spatial_groups.reduce(
              (acc, spatialGroup) => ({
                ...acc,
                ...spatialGroup.items.reduce((acc, itemId) => ({ ...acc, [itemId]: false }), {})
              }),
              {}
            )
          }
        : {
            ...selected,
            ...temporalGroup.spatial_groups.reduce(
              (acc, spatialGroup) => ({
                ...acc,
                ...spatialGroup.items.reduce((acc, itemId) => ({ ...acc, [itemId]: true }), {})
              }),
              {}
            )
          }
    )
  }

  return (
    <div ref={itemRef}>
      <ListItemButton onClick={() => setOpen(!open)}>
        <ListItemIcon>
          <Checkbox checked={isChecked} edge="start" disableRipple inputProps={{ 'aria-label': 'controlled' }} onClick={handleOnClick} />
        </ListItemIcon>
        <ListItemText primary={`${temporalGroup.name} (${totalItems})`} />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Divider component="li" />
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {temporalGroup.spatial_groups.map((spatialGroup) => (
            <SpatialGroupViewer
              key={spatialGroup.name}
              items={items}
              spatialGroup={spatialGroup}
              selected={selected}
              onSelected={onSelected}
              onHighlighted={onHighlighted}
            />
          ))}
        </List>
      </Collapse>
    </div>
  )
})

TemporalGroupViewer.propTypes = {
  items: PropTypes.object,
  temporalGroup: PropTypes.object,
  selected: PropTypes.object,
  onSelected: PropTypes.func,
  onHighlighted: PropTypes.func
}

const DiscoveryResultViewer = forwardRef(
  (
    { items, itemTree, itemSelectedStateDict, onSelected, onGoBack, onHighlighted, isTileLayerPreview, setIsTileLayerPreview, datasource },
    ref
  ) => {
    useImperativeHandle(ref, () => ({
      focusOn
    }))

    const { addNewTask } = useDownload()
    const [type, setType] = useState('raw')
    const handleChangeType = (e) => setType(e.target.value)

    const selected_item_ids = useMemo(
      () => Object.keys(itemSelectedStateDict).filter((itemId) => itemSelectedStateDict[itemId]),
      [itemSelectedStateDict]
    )

    async function handleDownload() {
      const listObjects = Object.keys(itemSelectedStateDict)
        .filter((itemId) => itemSelectedStateDict[itemId])
        .map((itemId) => {
          const item = items[itemId]
          return { id: itemId, link: Object.values(item.assets).find((asset) => asset.roles?.includes('tiles'))?.href }
        })

      listObjects.forEach(async (obj) => {
        const res = await requestDownloadItem({
          asset_href: obj.link,
          type: type
        })

        addNewTask({
          id: res.task_id,
          outputPath: res.output_path,
          itemId: obj.id,
          status: 'Running'
        })
      })
    }

    const itemList = useMemo(() => {
      return itemTree.temporal_groups.map((temporalGroup) => {
        const ref = createRef()
        return (
          <TemporalGroupViewer
            ref={ref}
            key={temporalGroup.name}
            items={items}
            temporalGroup={temporalGroup}
            selected={itemSelectedStateDict}
            onSelected={onSelected}
            onHighlighted={onHighlighted}
          />
        )
      })
    }, [itemTree, items, itemSelectedStateDict, onSelected, onHighlighted])

    function focusOn(label) {
      for (const item of itemList) {
        if (item.key == label) {
          item.ref.current.itemRef.current.scrollIntoView()
          item.ref.current.open(true)
        } else {
          item.ref.current.open(false)
        }
      }
    }

    return (
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Go back */}
        <Stack sx={{ flex: 'none' }} direction="row" justifyContent="space-between">
          <Button variant="text" size="small" color="inherit" startIcon={<ArrowBack />} onClick={onGoBack}>
            Back to Search
          </Button>

          <FormControlLabel
            sx={{ flex: 'none' }}
            control={
              <Switch
                checked={isTileLayerPreview}
                onClick={(event) => setIsTileLayerPreview(event.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
              />
            }
            label="TileLayer Preview"
          />
        </Stack>

        {/* Item List */}
        <PerfectScrollbar sx={{ flex: 1, minHeight: 0 }}>
          <List component="div">{itemList}</List>
        </PerfectScrollbar>

        {/* Submit */}
        <Box sx={{ display: 'flex', mt: 2, width: '100%', gap: 2 }}>
          <FormControl variant="filled" sx={{ minWidth: 120 }} size="small">
            <InputLabel id="demo-simple-select-filled-label">Type</InputLabel>
            <Select labelId="demo-simple-select-filled-label" id="demo-simple-select-filled" value={type} onChange={handleChangeType}>
              <MenuItem value={'raw'}>Raw</MenuItem>
              <MenuItem value={'jp2'}>JP2</MenuItem>
            </Select>
          </FormControl>
          <Button
            sx={{ flex: '1' }}
            startIcon={<Download />}
            variant="contained"
            onClick={handleDownload}
            disabled={selected_item_ids.length === 0}
          >
            Download
          </Button>
        </Box>
      </Box>
    )
  }
)

DiscoveryResultViewer.propTypes = {
  items: PropTypes.object,
  itemTree: PropTypes.object,
  itemSelectedStateDict: PropTypes.object,
  onSelected: PropTypes.func,
  selectedCollectionId: PropTypes.string,
  onHighlighted: PropTypes.func,
  onGoBack: PropTypes.func,
  isTileLayerPreview: PropTypes.bool,
  setIsTileLayerPreview: PropTypes.func,
  datasource: PropTypes.string
}

export default DiscoveryResultViewer
