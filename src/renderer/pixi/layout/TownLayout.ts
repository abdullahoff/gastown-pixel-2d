import type { GtRig } from '../../../main/gastown/types'
import { TILE_SIZE, HQ_WIDTH_TILES, HQ_HEIGHT_TILES, RIG_HEIGHT_TILES, RIG_MIN_WIDTH_TILES } from '../tiles/tileConfig'

export interface RoomPosition {
  x: number   // pixel x
  y: number   // pixel y
  widthTiles: number
  heightTiles: number
  rigName: string
}

export interface TownLayoutResult {
  hqPos: { x: number; y: number }
  hqWidth: number
  hqHeight: number
  rigPositions: RoomPosition[]
  worldWidth: number
  worldHeight: number
}

/** Calculate rig room width in tiles based on agent count */
function rigWidthTiles(agentCount: number): number {
  const deskRows = Math.ceil(agentCount / 2)
  return Math.max(RIG_MIN_WIDTH_TILES, 4 + deskRows * 3)
}

export function calculateLayout(rigs: GtRig[]): TownLayoutResult {
  const hqWidthPx = HQ_WIDTH_TILES * TILE_SIZE
  const hqHeightPx = HQ_HEIGHT_TILES * TILE_SIZE
  const rigHeightPx = RIG_HEIGHT_TILES * TILE_SIZE
  const roadGap = 4 * TILE_SIZE  // gap between HQ and rig row
  const rigGap = 3 * TILE_SIZE   // gap between rigs

  // Calculate rig positions
  const rigSizes = rigs.map(r => ({
    widthTiles: rigWidthTiles(r.agents.length),
    heightTiles: RIG_HEIGHT_TILES,
  }))

  const totalRigWidth = rigSizes.reduce((sum, s) => sum + s.widthTiles * TILE_SIZE, 0)
    + Math.max(0, rigs.length - 1) * rigGap

  // Center everything
  const centerX = 0

  // HQ centered at top
  const hqX = centerX - hqWidthPx / 2
  const hqY = -hqHeightPx - roadGap / 2

  // Rig row centered below
  const rigsStartX = centerX - totalRigWidth / 2
  const rigsY = roadGap / 2

  const rigPositions: RoomPosition[] = []
  let currentX = rigsStartX

  for (let i = 0; i < rigs.length; i++) {
    const wTiles = rigSizes[i].widthTiles
    rigPositions.push({
      x: currentX,
      y: rigsY,
      widthTiles: wTiles,
      heightTiles: RIG_HEIGHT_TILES,
      rigName: rigs[i].name,
    })
    currentX += wTiles * TILE_SIZE + rigGap
  }

  // World bounds
  const padding = 10 * TILE_SIZE
  const leftEdge = Math.min(hqX, rigsStartX) - padding
  const rightEdge = Math.max(hqX + hqWidthPx, currentX - rigGap) + padding
  const topEdge = hqY - padding
  const bottomEdge = rigsY + rigHeightPx + padding

  return {
    hqPos: { x: hqX, y: hqY },
    hqWidth: HQ_WIDTH_TILES,
    hqHeight: HQ_HEIGHT_TILES,
    rigPositions,
    worldWidth: rightEdge - leftEdge,
    worldHeight: bottomEdge - topEdge,
  }
}
