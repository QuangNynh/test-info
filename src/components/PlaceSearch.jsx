import React, { useEffect, useRef, useState } from 'react'
import { Box, InputBase, Paper, CircularProgress, List, ListItem, ListItemText, Divider, useTheme } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import config from 'config'

const PlaceSearch = ({ onSelect }) => {
  const theme = useTheme()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(false)
  const debounceRef = useRef()

  const handleClear = () => {
    setQuery('')
    setResults([])
  }

  const handleSearch = async (value) => {
    if (!value.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`${config.geocodeUrl}/autocomplete?q=${encodeURIComponent(value)}&limit=5`)
      const data = await res.json()
      setResults(data)
    } catch (err) {
      console.error('Search error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (query.trim()) {
      debounceRef.current = setTimeout(() => {
        if (!selected) {
          handleSearch(query)
        } else {
          setSelected(false)
        }
      }, 500)
    }
    return () => clearTimeout(debounceRef.current)
  }, [query])

  return (
    <Box>
      <Paper
        elevation={3}
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1.5,
          py: 0.5,
          position: 'relative',
          backgroundColor: theme.palette.secondary.main
        }}
      >
        <SearchIcon color="action" />
        <InputBase
          sx={{ ml: 1, flex: 1 }}
          placeholder="Enter your location name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading ? <CircularProgress size={20} /> : query ? <ClearIcon onClick={handleClear} sx={{ color: 'grey', height: 20 }} /> : null}
      </Paper>

      {/* Show Results if there are any */}
      {results.length > 0 && query && !loading && (
        <Paper
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            maxHeight: 250,
            overflowY: 'auto',
            mt: 1,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            borderRadius: 1,
            backgroundColor: theme.palette.secondary.main
          }}
        >
          <List sx={{ p: 0 }}>
            {results.map((result) => (
              <React.Fragment key={result.place_id}>
                <ListItem
                  sx={{ cursor: 'pointer', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
                  onClick={() => {
                    const coords = {
                      lat: parseFloat(result.center[1]),
                      lng: parseFloat(result.center[0])
                    }
                    onSelect?.({
                      coords,
                      displayName: result.name,
                      raw: result
                    })
                    setSelected(true)
                    setQuery(result.full_name)
                    setResults([])
                  }}
                >
                  <ListItemText primary={result.full_name} />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  )
}

export default PlaceSearch
