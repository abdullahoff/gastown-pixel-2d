import React, { useCallback } from 'react'
import { Graphics, TextStyle } from 'pixi.js'
import type { GtRig } from '../../../main/gastown/types'
import { FloorTiles } from '../tiles/FloorTiles'
import { WallTiles } from '../tiles/WallTiles'
import { RoofTiles } from '../tiles/RoofTiles'
import { Workstation } from './Workstation'
import { AgentSprite } from '../characters/AgentSprite'
import { SpawnButton } from '../interactions/SpawnButton'
import { StatusBubble } from '../effects/StatusBubble'
import { TILE_SIZE, COLORS } from '../tiles/tileConfig'

interface RigRoomProps {
  rig: GtRig
  x: number
  y: number
  widthTiles: number
  heightTiles: number
}

const signTextStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 4,
  fill: 0xe0e0e0,
  align: 'center',
})

function getMonitorColor(agent: { state?: string; running: boolean; has_work: boolean }): number {
  const isStuck = agent.state === 'stuck' || (agent.has_work && !agent.running)
  const isIdle = agent.state === 'idle' || (!agent.has_work && agent.running)
  if (isStuck) return 0xff3333
  if (isIdle) return 0xffd700
  return 0x4ade80
}

export function RigRoom({ rig, x, y, widthTiles, heightTiles }: RigRoomProps): React.ReactElement {
  const roomW = widthTiles * TILE_SIZE
  const agents = rig.agents

  // Two-column layout: left column faces right, right column faces left
  const wsWidth = 2 * TILE_SIZE
  const wsHeight = 3 * TILE_SIZE
  const startY = 2 * TILE_SIZE

  const leftColX = 1.5 * TILE_SIZE
  const rightColX = roomW - leftColX - wsWidth

  // Hanging sign drawing
  const drawSign = useCallback((g: Graphics) => {
    g.clear()
    const signW = Math.min(roomW * 0.6, 60)
    const signH = 12
    // Sign board
    g.rect(-signW / 2, 0, signW, signH).fill(COLORS.sign)
    g.rect(-signW / 2, 0, signW, 1).fill(COLORS.fence) // top edge
    g.rect(-signW / 2, signH - 1, signW, 1).fill(0x6a5a3a) // bottom edge
    // Hanging chains (2 small lines above)
    g.rect(-signW / 3, -4, 1, 4).fill(0x888888)
    g.rect(signW / 3, -4, 1, 4).fill(0x888888)
  }, [roomW])

  // Roof offset: roof sits above the room
  const roofY = -TILE_SIZE * 2 - 3

  return (
    <pixiContainer x={x} y={y}>
      {/* Roof */}
      <RoofTiles
        widthTiles={widthTiles}
        x={0}
        y={roofY}
        hasChimney={rig.has_refinery}
      />

      {/* Hanging sign below roof */}
      <pixiGraphics
        draw={drawSign}
        x={roomW / 2}
        y={roofY + TILE_SIZE * 2 + 3}
      />
      <pixiText
        text={rig.name.toUpperCase()}
        style={signTextStyle}
        x={roomW / 2}
        y={roofY + TILE_SIZE * 2 + 7}
        anchor={0.5}
      />

      {/* Floor */}
      <FloorTiles widthTiles={widthTiles} heightTiles={heightTiles} />

      {/* Walls */}
      <WallTiles widthTiles={widthTiles} heightTiles={heightTiles} />

      {/* Workstations and agents */}
      {agents.map((agent, i) => {
        const col = i % 2
        const row = Math.floor(i / 2)
        const wsX = col === 0 ? leftColX : rightColX
        const wsY = startY + row * (wsHeight + TILE_SIZE * 0.5)

        const monitorColor = getMonitorColor(agent)
        const agentX = wsX + (col === 0 ? 3 : TILE_SIZE - 2)
        const agentY = wsY + TILE_SIZE * 2

        return (
          <React.Fragment key={agent.session}>
            <Workstation x={wsX} y={wsY} monitorColor={monitorColor} />
            <AgentSprite
              agent={agent}
              x={agentX}
              y={agentY}
              rigName={rig.name}
            />
            <StatusBubble
              x={agentX + TILE_SIZE / 2}
              y={agentY - 14}
              state={agent.state}
              running={agent.running}
              hasWork={agent.has_work}
            />
          </React.Fragment>
        )
      })}

      {/* Spawn button */}
      <SpawnButton x={roomW - TILE_SIZE * 1.5} y={8} rigName={rig.name} />
    </pixiContainer>
  )
}
