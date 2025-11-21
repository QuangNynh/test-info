import React from 'react'
import { useParams } from 'react-router-dom'
import { Box } from '@mui/material'
import MarkdownViewer from 'components/MarkdownViewer'

const FileFormatDoc = () => {
    const { formatName } = useParams()
    const markdownPath = `/docs/file-formats/${formatName}.md`

    return (
        <Box
            sx={{
                minHeight: '100vh',
                width: '100%',
                bgcolor: 'background.default',
                py: 4,
                px: 2
            }}
        >
            <Box sx={{ mx: 'auto' }}>
                <MarkdownViewer filePath={markdownPath} />
            </Box>
        </Box>
    )
}

export default FileFormatDoc

