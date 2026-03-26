import React, { useCallback } from 'react'
import { Graphics, TextStyle } from 'pixi.js'
import { useSpawnStore } from '../../stores/spawnStore'

interface SpawnButtonProps {
  x: number
  y: number
  rigName: string
}

const plusStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 5,
  fill: 0xffffff,
  align: 'center',
})

export function SpawnButton({ x, y, rigName }: SpawnButtonProps): React.ReactElement {
  const handleClick = useCallback((e: any) => {
    const global = e.global || e.data?.global
    if (global) {
      useSpawnStore.getState().openMenu(rigName, { x: global.x, y: global.y })
    }
  }, [rigName])

  const drawCircle = useCallback((g: Graphics) => {
    g.clear()
    g.circle(0, 0, 6).fill(0x27ae60)
    g.circle(0, 0, 6).stroke({ color: 0x4ade80, width: 1 })
  }, [])

  return (
    <pixiContainer x={x} y={y} eventMode="static" cursor="pointer" onPointerDown={handleClick}>
      <pixiGraphics draw={drawCircle} />
      <pixiText text="+" style={plusStyle} anchor={0.5} y={-1} />
    </pixiContainer>
  )
}
