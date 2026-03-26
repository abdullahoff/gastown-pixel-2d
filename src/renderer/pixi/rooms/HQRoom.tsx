import React, { useCallback } from 'react'
import { Graphics, TextStyle } from 'pixi.js'
import type { GtAgent } from '../../../main/gastown/types'
import { FloorTiles } from '../tiles/FloorTiles'
import { WallTiles } from '../tiles/WallTiles'
import { RoofTiles } from '../tiles/RoofTiles'
import { Workstation } from './Workstation'
import { BookshelfTile, PlantTile } from '../tiles/FurnitureTiles'
import { AgentSprite } from '../characters/AgentSprite'
import { StatusBubble } from '../effects/StatusBubble'
import { TILE_SIZE, HQ_WIDTH_TILES, HQ_HEIGHT_TILES, COLORS } from '../tiles/tileConfig'

interface HQRoomProps {
  agents: GtAgent[]
  x: number
  y: number
}

const signTextStyle = new TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 5,
  fill: 0xffd700,
  align: 'center',
})

function getMonitorColor(agent: GtAgent): number {
  const isStuck = agent.state === 'stuck' || (agent.has_work && !agent.running)
  const isIdle = agent.state === 'idle' || (!agent.has_work && agent.running)
  if (isStuck) return 0xff3333
  if (isIdle) return 0xffd700
  return 0x4ade80
}

export function HQRoom({ agents, x, y }: HQRoomProps): React.ReactElement {
  const roomW = HQ_WIDTH_TILES * TILE_SIZE
  const roomH = HQ_HEIGHT_TILES * TILE_SIZE

  const mayorAgent = agents.find(a => a.role === 'coordinator')
  const deaconAgent = agents.find(a => a.role === 'health-check')
  const otherAgents = agents.filter(a => a.role !== 'coordinator' && a.role !== 'health-check')

  // Hanging sign
  const drawSign = useCallback((g: Graphics) => {
    g.clear()
    const signW = 50
    const signH = 14
    // Sign board
    g.rect(-signW / 2, 0, signW, signH).fill(COLORS.sign)
    g.rect(-signW / 2, 0, signW, 1).fill(COLORS.fence)
    g.rect(-signW / 2, signH - 1, signW, 1).fill(0x6a5a3a)
    // Hanging chains
    g.rect(-signW / 3, -4, 1, 4).fill(0x888888)
    g.rect(signW / 3, -4, 1, 4).fill(0x888888)
  }, [])

  const roofY = -TILE_SIZE * 2 - 3

  return (
    <pixiContainer x={x} y={y}>
      {/* Roof with chimney */}
      <RoofTiles
        widthTiles={HQ_WIDTH_TILES}
        x={0}
        y={roofY}
        hasChimney={true}
      />

      {/* Hanging sign below roof */}
      <pixiGraphics
        draw={drawSign}
        x={roomW / 2}
        y={roofY + TILE_SIZE * 2 + 3}
      />
      <pixiText
        text="HEADQUARTERS"
        style={signTextStyle}
        x={roomW / 2}
        y={roofY + TILE_SIZE * 2 + 7}
        anchor={0.5}
      />

      {/* Floor */}
      <FloorTiles widthTiles={HQ_WIDTH_TILES} heightTiles={HQ_HEIGHT_TILES} />

      {/* Walls */}
      <WallTiles widthTiles={HQ_WIDTH_TILES} heightTiles={HQ_HEIGHT_TILES} />

      {/* Bookshelves along top wall */}
      <BookshelfTile x={TILE_SIZE * 1} y={TILE_SIZE * 0.5} />
      <BookshelfTile x={TILE_SIZE * 2} y={TILE_SIZE * 0.5} />
      <BookshelfTile x={TILE_SIZE * 3} y={TILE_SIZE * 0.5} />
      <BookshelfTile x={TILE_SIZE * 8} y={TILE_SIZE * 0.5} />
      <BookshelfTile x={TILE_SIZE * 9} y={TILE_SIZE * 0.5} />
      <BookshelfTile x={TILE_SIZE * 10} y={TILE_SIZE * 0.5} />

      {/* Plants */}
      <PlantTile x={TILE_SIZE * 0.5} y={TILE_SIZE * 8} />
      <PlantTile x={TILE_SIZE * 10.5} y={TILE_SIZE * 8} />

      {/* Mayor workstation — center */}
      {mayorAgent && (
        <>
          <Workstation
            x={roomW / 2 - TILE_SIZE}
            y={TILE_SIZE * 3}
            monitorColor={getMonitorColor(mayorAgent)}
          />
          <AgentSprite
            agent={mayorAgent}
            x={roomW / 2 - TILE_SIZE + 3}
            y={TILE_SIZE * 5}
          />
          <StatusBubble
            x={roomW / 2}
            y={TILE_SIZE * 5 - 14}
            state={mayorAgent.state}
            running={mayorAgent.running}
            hasWork={mayorAgent.has_work}
          />
        </>
      )}

      {/* Deacon workstation — right side */}
      {deaconAgent && (
        <>
          <Workstation
            x={roomW - TILE_SIZE * 3.5}
            y={TILE_SIZE * 4}
            monitorColor={getMonitorColor(deaconAgent)}
          />
          <AgentSprite
            agent={deaconAgent}
            x={roomW - TILE_SIZE * 3.5 + 3}
            y={TILE_SIZE * 6}
          />
          <StatusBubble
            x={roomW - TILE_SIZE * 2.5}
            y={TILE_SIZE * 6 - 14}
            state={deaconAgent.state}
            running={deaconAgent.running}
            hasWork={deaconAgent.has_work}
          />
        </>
      )}

      {/* Other agents along left wall */}
      {otherAgents.map((agent, i) => (
        <React.Fragment key={agent.session}>
          <Workstation
            x={TILE_SIZE * 1}
            y={TILE_SIZE * (3 + i * 3)}
            monitorColor={getMonitorColor(agent)}
          />
          <AgentSprite
            agent={agent}
            x={TILE_SIZE * 1 + 3}
            y={TILE_SIZE * (5 + i * 3)}
          />
        </React.Fragment>
      ))}
    </pixiContainer>
  )
}
