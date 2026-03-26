import React from 'react'
import { DeskTile, MonitorTile, ChairTile } from '../tiles/FurnitureTiles'
import { MonitorGlow } from '../effects/MonitorGlow'
import { TILE_SIZE } from '../tiles/tileConfig'

interface WorkstationProps {
  x: number
  y: number
  monitorColor: number
}

/**
 * A 2×3 tile workstation:
 * Row 0: [crystal ball] [crystal ball]
 * Row 1: [desk        ] [desk        ]
 * Row 2: [stool       ] [empty       ]
 */
export function Workstation({ x, y, monitorColor }: WorkstationProps): React.ReactElement {
  return (
    <pixiContainer x={x} y={y}>
      {/* Crystal balls / monitors (row 0) */}
      <MonitorTile x={0} y={0} screenColor={monitorColor} />
      <MonitorTile x={TILE_SIZE} y={0} screenColor={monitorColor} />

      {/* Crystal ball glow — centered on orb (approx at x:5-11, y:2-9 within tile) */}
      <MonitorGlow x={4} y={2} width={8} height={8} color={monitorColor} />
      <MonitorGlow x={TILE_SIZE + 4} y={2} width={8} height={8} color={monitorColor} />

      {/* Desk (row 1) */}
      <DeskTile x={0} y={TILE_SIZE} />

      {/* Stool (row 2) */}
      <ChairTile x={2} y={TILE_SIZE * 2} />
    </pixiContainer>
  )
}
