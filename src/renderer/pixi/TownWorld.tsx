import React, { useCallback, useMemo } from 'react'
import { Graphics } from 'pixi.js'
import { useTownStore } from '../stores/townStore'
import { calculateLayout } from './layout/TownLayout'
import { HQRoom } from './rooms/HQRoom'
import { RigRoom } from './rooms/RigRoom'
import { Pathways } from './decorations/Pathways'
import { Trees } from './decorations/Trees'
import { Decorations } from './decorations/Decorations'
import { TILE_SIZE, COLORS } from './tiles/tileConfig'

const GRASS_SHADES = [COLORS.grass, COLORS.grassLight, COLORS.grassDark] as const

export function TownWorld(): React.ReactElement {
  const agents = useTownStore(s => s.agents)
  const rigs = useTownStore(s => s.rigs)

  const layout = useMemo(() => calculateLayout(rigs), [rigs])

  // Ground background with varied grass pattern
  const drawGround = useCallback((g: Graphics) => {
    g.clear()
    const halfW = layout.worldWidth / 2
    const halfH = layout.worldHeight / 2
    const cols = Math.ceil(layout.worldWidth / TILE_SIZE)
    const rows = Math.ceil(layout.worldHeight / TILE_SIZE)

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const shade = GRASS_SHADES[(row * 127 + col * 311) % 3]
        g.rect(-halfW + col * TILE_SIZE, -halfH + row * TILE_SIZE, TILE_SIZE, TILE_SIZE).fill(shade)
      }
    }
  }, [layout.worldWidth, layout.worldHeight])

  return (
    <pixiContainer>
      {/* Ground */}
      <pixiGraphics draw={drawGround} />

      {/* Trees around the perimeter */}
      <Trees
        worldWidth={layout.worldWidth}
        worldHeight={layout.worldHeight}
        offsetX={0}
        offsetY={0}
      />

      {/* Decorations */}
      <Decorations layout={layout} />

      {/* Pathways connecting rooms */}
      <Pathways layout={layout} />

      {/* HQ Room */}
      <HQRoom
        agents={agents}
        x={layout.hqPos.x}
        y={layout.hqPos.y}
      />

      {/* Rig Rooms */}
      {layout.rigPositions.map((pos) => {
        const rig = rigs.find(r => r.name === pos.rigName)
        if (!rig) return null
        return (
          <RigRoom
            key={pos.rigName}
            rig={rig}
            x={pos.x}
            y={pos.y}
            widthTiles={pos.widthTiles}
            heightTiles={pos.heightTiles}
          />
        )
      })}
    </pixiContainer>
  )
}
