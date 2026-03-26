import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useSpawnStore } from '../stores/spawnStore'
import { useTownStore } from '../stores/townStore'

/** Popup that appears when clicking "+" on a rig — lets you add agents */
function AgentSpawnPopup(): React.ReactElement | null {
  const { open, rigName, screenPos, close } = useSpawnStore()
  const demoMode = useTownStore(s => s.demoMode)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close()
    }
    const id = setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => { clearTimeout(id); document.removeEventListener('mousedown', handler) }
  }, [open, close])

  useEffect(() => {
    if (!open) { setResult(null); setLoading(false) }
  }, [open])

  const spawn = useCallback(async (type: 'polecat' | 'crew') => {
    if (!rigName) return
    setLoading(true)
    setResult(null)

    if (demoMode) {
      useTownStore.getState().spawnDemoAgent(rigName, type)
      setResult({ ok: true, msg: `Added ${type}` })
      setLoading(false)
      setTimeout(close, 600)
      return
    }

    try {
      const cmd = type === 'polecat' ? 'add-polecat' : 'add-crew'
      const res = await window.electronAPI.execGt(['rig', cmd, rigName])
      if (res.success) {
        setResult({ ok: true, msg: `Added ${type}` })
        useTownStore.getState().addEvent(`Spawned ${type} on ${rigName}`, 'success')
        setTimeout(close, 800)
      } else {
        setResult({ ok: false, msg: res.error || 'Unknown error' })
      }
    } catch (err) {
      setResult({ ok: false, msg: String(err) })
    } finally {
      setLoading(false)
    }
  }, [rigName, close, demoMode])

  if (!open || !screenPos) return null

  return (
    <div
      ref={menuRef}
      className="pixel-panel"
      style={{
        position: 'absolute',
        left: Math.min(screenPos.x - 80, window.innerWidth - 180),
        top: Math.min(screenPos.y + 10, window.innerHeight - 120),
        zIndex: 200,
        padding: '8px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        fontFamily: '"Press Start 2P", monospace',
        fontSize: 7,
        color: '#e0e0e0',
        minWidth: 140,
      }}
    >
      <div style={{ color: '#ffd700', fontSize: 7, marginBottom: 2 }}>
        SPAWN — {rigName?.toUpperCase()}
      </div>
      <button className="pixel-button" style={{ width: '100%' }} disabled={loading} onClick={() => spawn('polecat')}>
        {loading ? '...' : 'Add Polecat'}
      </button>
      <button className="pixel-button" style={{ width: '100%' }} disabled={loading} onClick={() => spawn('crew')}>
        {loading ? '...' : 'Add Crew'}
      </button>
      {result && (
        <div style={{ fontSize: 6, color: result.ok ? '#4ade80' : '#ff3333', wordBreak: 'break-word' }}>
          {result.msg}
        </div>
      )}
    </div>
  )
}

/** Modal dialog for creating a new rig */
function CreateRigDialog(): React.ReactElement | null {
  const { createRigOpen, closeCreateRig } = useSpawnStore()
  const demoMode = useTownStore(s => s.demoMode)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (createRigOpen) {
      setName('')
      setError('')
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [createRigOpen])

  const submit = useCallback(async () => {
    const trimmed = name.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
    if (!trimmed) { setError('Enter a name'); return }

    setLoading(true)
    setError('')

    if (demoMode) {
      useTownStore.getState().createDemoRig(trimmed)
      closeCreateRig()
      return
    }

    try {
      const res = await window.electronAPI.execGt(['rig', 'create', trimmed])
      if (res.success) {
        useTownStore.getState().addEvent(`Created rig: ${trimmed}`, 'success')
        closeCreateRig()
      } else {
        setError(res.error || 'Failed')
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }, [name, demoMode, closeCreateRig])

  if (!createRigOpen) return null

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 300,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0,0,0,0.5)',
    }} onClick={closeCreateRig}>
      <div
        className="pixel-panel"
        style={{
          padding: '14px 18px',
          fontFamily: '"Press Start 2P", monospace',
          fontSize: 8,
          color: '#e0e0e0',
          minWidth: 220,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ color: '#ffd700', fontSize: 8 }}>CREATE RIG</div>
        <input
          ref={inputRef}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit() }}
          placeholder="rig-name"
          style={{
            background: '#0a0a1e',
            border: '2px solid #0f3460',
            color: '#e0e0e0',
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 8,
            padding: '6px 8px',
            outline: 'none',
            width: '100%',
            boxSizing: 'border-box',
          }}
        />
        {error && <div style={{ color: '#ff3333', fontSize: 6 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="pixel-button" style={{ flex: 1 }} disabled={loading} onClick={submit}>
            {loading ? '...' : 'CREATE'}
          </button>
          <button className="pixel-button" style={{ flex: 1 }} onClick={closeCreateRig}>
            CANCEL
          </button>
        </div>
      </div>
    </div>
  )
}

/** Combined spawn UI — renders both popup and dialog */
export function SpawnMenu(): React.ReactElement {
  return (
    <>
      <AgentSpawnPopup />
      <CreateRigDialog />
    </>
  )
}
