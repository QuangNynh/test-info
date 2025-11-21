import { useRef, useState, useMemo } from 'react'

import AOIManagement from './aoi-management'
import { AOIProvider } from 'contexts/AOIContext'
import ExplorerForm from './ExplorerForm'
import ExplorerMapModule from './ExplorerMapModule'
import ExplorerResultViewer from './ExplorerResultViewer'
import DropZone from './DropZone'
import HighlightedItemMapModule from './HighlightedItemMapModule'
import LeftControl from './left-control'
import { MapProvider } from './Map'
import SelectedItemMapModule from './SelectedItemMapModule'
import Timeline from './Timeline'
import ExplorerButton from './ExplorerButton'
import Explorer from './Explorer'
const ExplorerPage = () => {
  const [itemDict, setItemDict] = useState(null)
  const [itemTree, setItemTree] = useState(null)
  const [highlightedItemId, setHighlightedItemId] = useState(null)
  const [controlVisible, setControlVisible] = useState(false)
  const [explorerVisible, setExplorerVisible] = useState(true)
  const [isTileLayerPreview, setIsTileLayerPreview] = useState(false)
  const [datasource, setDatasource] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [timelineType, setTimelineType] = useState('MONTHLY')

  const [itemSelectedStateDict, setItemSelectedStateDict] = useState({})

  const isResultAvailable = itemDict && itemTree

  const highlightedItem = itemDict && itemDict[highlightedItemId]

  const resultRef = useRef()

  const leftControlVisible = useMemo(() => controlVisible || explorerVisible, [controlVisible, explorerVisible])

  function handleSubmitExplorer(data) {
    setItemDict(data.items)
    setItemTree(data.item_tree)
    setDatasource(data.datasource_id)
    setTimelineType(data.timeline_type)
    const timelineData = data.item_tree.temporal_groups.map((temporalGroup) => {
      const totalItems = temporalGroup.spatial_groups.reduce((acc, spatialGroup) => acc + spatialGroup.items.length, 0)
      return {
        label: temporalGroup.name,
        count: totalItems
      }
    })
    setTimeline(timelineData)
  }

  function handleGoBack() {
    setItemDict(null)
    setItemTree(null)
    setItemSelectedStateDict({})
    setHighlightedItemId(null)
    setTimeline([])
    setTimelineType('')
  }

  const toggleControlVisibility = () => {
    if (explorerVisible) {
      setExplorerVisible(!explorerVisible)
    }

    setControlVisible(!controlVisible)
  }

  const toggleExplorerVisibility = () => {
    setExplorerVisible(!explorerVisible)
  }

  const openCollapedControl = (label) => {
    resultRef.current.focusOn(label)
  }

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <AOIProvider>
        <DropZone>
          <MapProvider leftControlVisible={leftControlVisible}>
            <ExplorerMapModule />
            <SelectedItemMapModule items={itemDict} selected={itemSelectedStateDict} isTileLayerPreview={isTileLayerPreview} />
            <HighlightedItemMapModule highlightedItem={highlightedItem} />
            <LeftControl
              controlVisible={controlVisible}
              setControlVisible={setControlVisible}
              toggleControlVisibility={toggleControlVisibility}
            />
            <AOIManagement toggleControlVisibility={toggleControlVisibility} />
            <ExplorerButton
              hiden={controlVisible || explorerVisible}
              setControlVisible={setExplorerVisible}
              controlVisible={explorerVisible}
            />
            <Explorer
              controlVisible={explorerVisible}
              setControlVisible={setExplorerVisible}
              toggleControlVisibility={toggleExplorerVisibility}
            >
              <div style={{ display: isResultAvailable ? 'none' : 'block', height: '100%' }}>
                <ExplorerForm onSubmit={handleSubmitExplorer} />
              </div>
              {isResultAvailable && (
                <ExplorerResultViewer
                  ref={resultRef}
                  items={itemDict}
                  itemTree={itemTree}
                  itemSelectedStateDict={itemSelectedStateDict}
                  isTileLayerPreview={isTileLayerPreview}
                  setIsTileLayerPreview={setIsTileLayerPreview}
                  onHighlighted={setHighlightedItemId}
                  onSelected={setItemSelectedStateDict}
                  onGoBack={handleGoBack}
                  datasource={datasource}
                  openCollapedControl={openCollapedControl}
                />
              )}
            </Explorer>
            {isResultAvailable && (
              <Timeline
                timeline={timeline}
                type={timelineType}
                openCollapedControl={openCollapedControl}
                leftControlVisible={leftControlVisible}
              />
            )}
          </MapProvider>
        </DropZone>
      </AOIProvider>
    </div>
  )
}

export default ExplorerPage
