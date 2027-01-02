import { useEffect, useState } from 'react'
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { MonacoBinding } from 'y-monaco'

self.MonacoEnvironment = { getWorker: () => new editorWorker() }
loader.config({ monaco })

function Room({ roomId }) {
  const [editor, setEditor] = useState(null)

  useEffect(() => {
    if (!editor) return
    const doc = new Y.Doc()
    const provider = new HocuspocusProvider({
      url: 'ws://localhost:1234',
      name: roomId,
      document: doc,
    })
    const model = editor.getModel()
    model.setEOL(0)
    const binding = new MonacoBinding(
      doc.getText('main'), model, new Set([editor]), provider.awareness
    )
    return () => {
      binding.destroy()
      provider.destroy()
      doc.destroy()
    }
  }, [editor, roomId])

  return (
    <>
      <button onClick={() => navigator.clipboard.writeText(window.location.href)}>
        Copy invite link
      </button>
      <Editor height="90vh" defaultLanguage="javascript" onMount={setEditor} />
    </>
  )
}

export default function App() {
  const match = window.location.pathname.match(/^\/room\/([\w-]+)/)
  if (match) return <Room roomId={match[1]} />

  const createRoom = () => {
    window.location.href = `/room/${crypto.randomUUID()}`
  }
  return <button onClick={createRoom}>Create room</button>
}