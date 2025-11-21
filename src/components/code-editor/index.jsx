import Editor from '@monaco-editor/react'
import PropTypes from 'prop-types'
import { useTheme } from '@mui/material/styles'

const CodeEditor = ({ code, setCode }) => {
  const theme = useTheme()

  return (
    <Editor
      height="100%"
      defaultLanguage="json"
      value={code}
      onChange={setCode}
      theme={theme.palette.mode === 'dark' ? 'vs-dark' : 'vs-light'}
      options={{
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 14
      }}
    />
  )
}

CodeEditor.propTypes = {
  code: PropTypes.string.isRequired,
  setCode: PropTypes.func.isRequired
}

export default CodeEditor
