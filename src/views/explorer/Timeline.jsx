import { Box, Typography } from '@mui/material'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import PropTypes from 'prop-types'

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const quarterLabels = ['Q1', 'Q2', 'Q3', 'Q4']
const halfYearLabels = ['H1', 'H2']
const yearLabels = []
for (let i = 1990; i <= 2099; i++) {
  yearLabels.push(i.toString())
}
export default function Timeline({ timeline, type = 'MONTHLY', openCollapedControl, leftControlVisible }) {
  const lstLabels =
    type === 'MONTHLY' ? monthLabels : type === 'QUARTERLY' ? quarterLabels : type === 'HALF_YEARLY' ? halfYearLabels : yearLabels
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    if (containerRef.current) {
      const updateWidth = () => {
        setContainerWidth(containerRef.current.offsetWidth - 32)
      }

      updateWidth()

      window.addEventListener('resize', updateWidth)
      return () => window.removeEventListener('resize', updateWidth)
    }
  }, [])

  const timelinePoints = useMemo(() => {
    if (containerWidth === 0) return []

    const getTimeValue = (label) => {
      if (type !== 'YEARLY') {
        const [time, yearStr] = label.split(' ')
        const year = parseInt(yearStr)
        const timeIndex = lstLabels.indexOf(time)
        return (year - 2000) * lstLabels.length + timeIndex
      } else {
        const year = parseInt(label)
        return year - 2000
      }
    }

    const timeValues = timeline.map((event) => getTimeValue(event.label))
    const startTime = Math.min(...timeValues)
    const endTime = Math.max(...timeValues)
    const totalSection = endTime - startTime + 1
    const startPosition = containerWidth / totalSection / 2
    const sectionWidth = containerWidth / totalSection

    return timeline.map((event) => {
      const monthValue = getTimeValue(event.label)

      const position = startPosition + (monthValue - startTime) * sectionWidth
      return {
        ...event,
        position,
        monthValue
      }
    })
  }, [timeline, lstLabels, containerWidth])

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'absolute',
        left: leftControlVisible ? '350px' : 0,
        right: 0,
        bottom: 0,
        height: '100px',
        background: 'linear-gradient(to top, rgb(0, 0, 0), transparent)',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        p: 2
      }}
    >
      <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center' }}>
        <Box
          sx={{
            position: 'absolute',
            height: 2,
            backgroundColor: 'grey.300',
            left: 0,
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 1
          }}
        />

        {timelinePoints.map((event, index) => (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              left: `${event.position}px`,
              top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {event.count !== undefined && (
                <Typography
                  variant="caption"
                  sx={{
                    mb: 1,
                    color: 'white',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {event.label.split(' ')[1]}
                </Typography>
              )}

              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: 'primary.main',
                  borderRadius: '50%',
                  zIndex: 10,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: '0px 0px 10px 2px rgba(255, 255, 255, 0.8)'
                  }
                }}
                onClick={() => openCollapedControl(event.label)}
              />

              <Typography
                variant="caption"
                sx={{
                  mt: 1,
                  color: 'white',
                  whiteSpace: 'nowrap'
                }}
              >
                {event.label.split(' ')[0]}({event.count})
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

Timeline.propTypes = {
  timeline: PropTypes.array.isRequired,
  type: PropTypes.oneOf(['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY'])
}
