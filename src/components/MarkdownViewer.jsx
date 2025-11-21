import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Box, CircularProgress, Typography, Paper } from '@mui/material'
import { useTheme } from '@mui/material/styles'

const MarkdownViewer = ({ filePath }) => {
    const [content, setContent] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const theme = useTheme()

    useEffect(() => {
        const fetchMarkdown = async () => {
            try {
                setLoading(true)
                setError(null)
                const response = await fetch(filePath)

                if (!response.ok) {
                    throw new Error(`Failed to load: ${response.statusText}`)
                }

                const text = await response.text()
                setContent(text)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        if (filePath) {
            fetchMarkdown()
        }
    }, [filePath])

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        )
    }

    if (error) {
        return (
            <Box p={3}>
                <Typography color="error">Error loading documentation: {error}</Typography>
            </Box>
        )
    }

    return (
        <Paper
            elevation={0}
            sx={{
                p: 4,
                maxWidth: '1200px',
                mx: 'auto',
                '& h1': {
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    mb: 3,
                    color: theme.palette.text.primary,
                    borderBottom: `2px solid ${theme.palette.divider}`,
                    pb: 2
                },
                '& h2': {
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    mt: 4,
                    mb: 2,
                    color: theme.palette.text.primary
                },
                '& h3': {
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    mt: 3,
                    mb: 1.5,
                    color: theme.palette.text.primary
                },
                '& p': {
                    mb: 2,
                    lineHeight: 1.8,
                    color: theme.palette.text.secondary
                },
                '& ul, & ol': {
                    mb: 2,
                    pl: 3,
                    '& li': {
                        mb: 1,
                        lineHeight: 1.8
                    }
                },
                '& table': {
                    width: '100%',
                    borderCollapse: 'collapse',
                    mb: 3,
                    '& th, & td': {
                        border: `1px solid ${theme.palette.divider}`,
                        padding: theme.spacing(1.5),
                        textAlign: 'left'
                    },

                },
                '& code': {
                    backgroundColor: theme.palette.mode === 'dark'
                        ? theme.palette.grey[800]
                        : theme.palette.grey[100],
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.9em',
                    fontFamily: 'monospace'
                },
                '& pre': {
                    backgroundColor: theme.palette.mode === 'dark'
                        ? theme.palette.grey[900]
                        : theme.palette.grey[100],
                    padding: theme.spacing(2),
                    borderRadius: '4px',
                    overflow: 'auto',
                    mb: 2,
                    '& code': {
                        backgroundColor: 'transparent',
                        padding: 0
                    }
                },
                '& blockquote': {
                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                    pl: 2,
                    ml: 0,
                    fontStyle: 'italic',
                    color: theme.palette.text.secondary,
                    mb: 2
                },
                '& a': {
                    color: theme.palette.primary.main,
                    textDecoration: 'none',
                    '&:hover': {
                        textDecoration: 'underline'
                    }
                },
                '& hr': {
                    border: 'none',
                    borderTop: `1px solid ${theme.palette.divider}`,
                    my: 3
                }
            }}
        >
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {content}
            </ReactMarkdown>
        </Paper>
    )
}

export default MarkdownViewer

