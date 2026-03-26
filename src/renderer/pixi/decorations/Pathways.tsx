import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'
import type { RoomPosition, TownLayoutResult } from '../layout/TownLayout'
import { TILE_SIZE, COLORS } from '../tiles/tileConfig'

interface PathwaysProps {
  layout: TownLayoutResult
}

/** Draw dithered edge pixels along a rectangle border */
function ditherEdge(g: Graphics, x: number, y: number, w: number, h: number): void {
  // Top and bottom edges
  for (let px = 0; px < w; px++) {
    if (px % 2 === 0) {
      g.rect(x + px, y, 1, 1).fill(COLORS.pathEdge)
      g.rect(x + px, y + h - 1, 1, 1).fill(COLORS.pathEdge)
    }
  }
  // Left and right edges
  for (let py = 0; py < h; py++) {
    if (py % 2 === 0) {
      g.rect(x, y + py, 1, 1).fill(COLORS.pathEdge)
      g.rect(x + w - 1, y + py, 1, 1).fill(COLORS.pathEdge)
    }
  }
}

export function Pathways({ layout }: PathwaysProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()
    const { hqPos, hqWidth, hqHeight, rigPositions } = layout

    const hqCenterX = hqPos.x + (hqWidth * TILE_SIZE) / 2
    const hqBottom = hqPos.y + hqHeight * TILE_SIZE

    for (const rig of rigPositions) {
      const rigCenterX = rig.x + (rig.widthTiles * TILE_SIZE) / 2
      const rigTop = rig.y

      const roadWidth = 10

      // Vertical segment from HQ bottom to rig top
      const vertX = hqCenterX - roadWidth / 2
      const vertBorderX = vertX - 2
      const vertBorderW = roadWidth + 4
      const vertH = rigTop - hqBottom
      g.rect(vertBorderX, hqBottom, vertBorderW, vertH).fill(COLORS.pathEdge)
      g.rect(vertX, hqBottom, roadWidth, vertH).fill(COLORS.path)
      ditherEdge(g, vertBorderX, hqBottom, vertBorderW, vertH)

      // Horizontal segment from HQ center to rig center
      if (Math.abs(rigCenterX - hqCenterX) > 2) {
        const minX = Math.min(hqCenterX, rigCenterX)
        const maxX = Math.max(hqCenterX, rigCenterX)
        const roadY = rigTop - roadWidth / 2
        const hBorderX = minX - roadWidth / 2 - 2
        const hBorderW = maxX - minX + roadWidth + 4
        const hBorderY = roadY - 2
        const hBorderH = roadWidth + 4
        g.rect(hBorderX, hBorderY, hBorderW, hBorderH).fill(COLORS.pathEdge)
        g.rect(minX - roadWidth / 2, roadY, maxX - minX + roadWidth, roadWidth).fill(COLORS.path)
        ditherEdge(g, hBorderX, hBorderY, hBorderW, hBorderH)
      }
    }
  }, [layout])

  return <pixiGraphics draw={draw} />
}
