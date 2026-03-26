import React, { useEffect, useRef, useState } from 'react'
import { Application } from '@pixi/react'
import { loadAllAssets } from './assetLoader'
import { Viewport } from './Viewport'
import { TownWorld } from './TownWorld'

export function PixiCanvas(): React.ReactElement {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadAllAssets()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('PixiJS asset load error:', err)
        setError(String(err))
        // Still mark ready — we have fallback graphics
        setReady(true)
      })
  }, [])

  if (!ready) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '"Press Start 2P", monospace',
        fontSize: 10,
        color: '#888',
      }}>
        Loading assets...
      </div>
    )
  }

  if (error) {
    console.warn('Asset load had errors, continuing with fallbacks:', error)
  }

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      <Application
        resizeTo={containerRef}
        background={0x4a7a2a}
        antialias={false}
        roundPixels={true}
        resolution={2}
        autoDensity={true}
      >
        <Viewport>
          <TownWorld />
        </Viewport>
      </Application>
    </div>
  )
}
