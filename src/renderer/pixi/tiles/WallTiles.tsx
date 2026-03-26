import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'
import { TILE_SIZE, COLORS } from './tileConfig'

interface WallTilesProps {
  widthTiles: number
  heightTiles: number
  x?: number
  y?: number
}

export function WallTiles({ widthTiles, heightTiles, x = 0, y = 0 }: WallTilesProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()

    const w = widthTiles * TILE_SIZE
    const h = heightTiles * TILE_SIZE
    const wallThickness = 6
    const mortarColor = 0x3a2a1a
    const brickW = 8
    const brickH = 3

    // Draw stone brick pattern for a wall segment
    const drawBricks = (wx: number, wy: number, ww: number, wh: number): void => {
      // Fill base
      g.rect(wx, wy, ww, wh).fill(COLORS.wall)

      let row = 0
      let py = wy
      while (py < wy + wh) {
        const bh = Math.min(brickH, wy + wh - py)
        // Offset every other row by half a brick
        const offset = row % 2 === 0 ? 0 : brickW / 2
        let px = wx - offset
        while (px < wx + ww) {
          const clippedX = Math.max(px, wx)
          const clippedRight = Math.min(px + brickW, wx + ww)
          const clippedW = clippedRight - clippedX
          if (clippedW > 1) {
            // Alternate brick color
            const brickColor = (row + Math.floor((px - wx) / brickW)) % 2 === 0
              ? COLORS.wall
              : COLORS.wallHighlight
            g.rect(clippedX, py, clippedW, bh).fill(brickColor)

            // Mortar lines (right edge and bottom edge)
            if (clippedRight < wx + ww) {
              g.rect(clippedRight - 1, py, 1, bh).fill(mortarColor)
            }
          }
          px += brickW
        }
        // Horizontal mortar line between rows
        if (py + bh < wy + wh) {
          g.rect(wx, py + bh - 1, ww, 1).fill(mortarColor)
        }
        py += brickH
        row++
      }
    }

    // Top wall
    drawBricks(0, 0, w, wallThickness)

    // Bottom wall with doorway gap
    const doorWidthTiles = 3
    const doorPx = doorWidthTiles * TILE_SIZE
    const doorStart = Math.floor((w - doorPx) / 2)
    const doorEnd = doorStart + doorPx

    // Left part of bottom wall
    drawBricks(0, h - wallThickness, doorStart, wallThickness)
    // Doorway (dark gap)
    g.rect(doorStart, h - wallThickness, doorPx, wallThickness).fill(COLORS.doorway)
    // Right part of bottom wall
    drawBricks(doorEnd, h - wallThickness, w - doorEnd, wallThickness)

    // Left wall
    drawBricks(0, 0, wallThickness, h)

    // Right wall
    drawBricks(w - wallThickness, 0, wallThickness, h)

    // Corner posts (wooden accent)
    g.rect(0, 0, 4, 4).fill(COLORS.fence)
    g.rect(w - 4, 0, 4, 4).fill(COLORS.fence)
    g.rect(0, h - 4, 4, 4).fill(COLORS.fence)
    g.rect(w - 4, h - 4, 4, 4).fill(COLORS.fence)
  }, [widthTiles, heightTiles])

  return <pixiGraphics x={x} y={y} draw={draw} />
}
