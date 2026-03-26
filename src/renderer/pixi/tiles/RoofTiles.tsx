import React, { useCallback } from 'react'
import { Graphics } from 'pixi.js'
import { TILE_SIZE, COLORS } from './tileConfig'

interface RoofTilesProps {
  widthTiles: number
  x?: number
  y?: number
  hasChimney?: boolean
}

export function RoofTiles({ widthTiles, x = 0, y = 0, hasChimney = false }: RoofTilesProps): React.ReactElement {
  const draw = useCallback((g: Graphics) => {
    g.clear()

    // Roof extends 1 tile past walls on each side
    const overhang = TILE_SIZE
    const roofW = widthTiles * TILE_SIZE + overhang * 2
    const roofH = TILE_SIZE * 2 // roof is 2 tiles tall
    const stripeH = 4

    // Draw horizontal stripe pattern
    let py = 0
    let stripeIndex = 0
    while (py < roofH) {
      const sh = Math.min(stripeH, roofH - py)
      const color = stripeIndex % 2 === 0 ? COLORS.roofMain : COLORS.roofShadow
      g.rect(-overhang, py, roofW, sh).fill(color)
      py += stripeH
      stripeIndex++
    }

    // Ridge line at top (highlight)
    g.rect(-overhang, 0, roofW, 2).fill(COLORS.roofHighlight)

    // Optional chimney on the right side
    if (hasChimney) {
      const chimneyW = 6
      const chimneyH = 10
      const chimneyX = roofW - overhang - TILE_SIZE * 2
      const chimneyY = -chimneyH + 2
      g.rect(chimneyX - overhang, chimneyY, chimneyW, chimneyH).fill(0x6b5344)
      // Chimney cap
      g.rect(chimneyX - overhang - 1, chimneyY, chimneyW + 2, 2).fill(0x5a4434)
    }

    // Shadow below the overhang (semi-transparent dark strip)
    g.rect(-overhang, roofH, roofW, 3).fill({ color: 0x000000, alpha: 0.25 })
  }, [widthTiles, hasChimney])

  return <pixiGraphics x={x} y={y} draw={draw} />
}
