import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'
import { TILE_SIZE, COLORS } from './tileConfig'

interface FloorTilesProps {
  widthTiles: number
  heightTiles: number
  x?: number
  y?: number
}

export function FloorTiles({ widthTiles, heightTiles, x = 0, y = 0 }: FloorTilesProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()
    for (let row = 0; row < heightTiles; row++) {
      for (let col = 0; col < widthTiles; col++) {
        const isLight = (row + col) % 2 === 0

        // Simple hash to determine "knot" tiles — every ~4th tile
        const hash = ((row * 7 + col * 13 + row * col) >>> 0) % 4
        const isKnot = hash === 0

        let color: number
        if (isKnot) {
          color = 0x7a6345 // darker wood knot shade
        } else {
          color = isLight ? COLORS.floorLight : COLORS.floorDark
        }

        g.rect(
          col * TILE_SIZE,
          row * TILE_SIZE,
          TILE_SIZE,
          TILE_SIZE
        ).fill(color)
      }
    }
  }, [widthTiles, heightTiles])

  return <pixiGraphics x={x} y={y} draw={draw} />
}
