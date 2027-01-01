import { useEffect, useState } from 'react'
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { MonacoBinding } from 'y-monaco'

self.MonacoEnvironment = { getWorker: () => new editorWorker() }
loader.config({ monaco })

export default function App() {
  const [editor, setEditor] = useState(null)

  useEffect(() => {
    if (!editor) return
    const doc = new Y.Doc()
    const provider = new HocuspocusProvider({
      url: 'ws://localhost:1234',
      name: 'test-room',
      document: doc,
    })
    const model = editor.getModel()
    model.setEOL(0) // same line endings on Windows and Mac
    const binding = new MonacoBinding(
      doc.getText('main'), model, new Set([editor]), provider.awareness
    )
    return () => {
      binding.destroy()
      provider.destroy()
      doc.destroy()
    }
  }, [editor])

  return (
    <Editor
      height="90vh"
      defaultLanguage="javascript"
      onMount={(instance) => setEditor(instance)}
    />
  )
}