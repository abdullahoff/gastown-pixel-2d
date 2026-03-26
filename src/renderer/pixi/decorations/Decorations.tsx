import React, { useCallback, useMemo } from 'react'
import { Graphics } from 'pixi.js'
import type { TownLayoutResult } from '../layout/TownLayout'
import { TILE_SIZE, COLORS } from '../tiles/tileConfig'

interface DecorationsProps {
  layout: TownLayoutResult
}

/** Simple seeded hash for deterministic placement */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

/** Check if a point overlaps any room (HQ or rigs) with some padding */
function overlapsRoom(
  px: number,
  py: number,
  layout: TownLayoutResult,
  padding: number = TILE_SIZE
): boolean {
  const { hqPos, hqWidth, hqHeight, rigPositions } = layout
  const hqLeft = hqPos.x - padding
  const hqRight = hqPos.x + hqWidth * TILE_SIZE + padding
  const hqTop = hqPos.y - padding
  const hqBottom = hqPos.y + hqHeight * TILE_SIZE + padding

  if (px >= hqLeft && px <= hqRight && py >= hqTop && py <= hqBottom) {
    return true
  }

  for (const rig of rigPositions) {
    const rLeft = rig.x - padding
    const rRight = rig.x + rig.widthTiles * TILE_SIZE + padding
    const rTop = rig.y - padding
    const rBottom = rig.y + rig.heightTiles * TILE_SIZE + padding
    if (px >= rLeft && px <= rRight && py >= rTop && py <= rBottom) {
      return true
    }
  }

  return false
}

const FLOWER_COLORS = [0xff6b6b, 0xffdd44, 0xff88cc, 0x88bbff] as const

export function Decorations({ layout }: DecorationsProps): React.ReactElement {
  const halfW = layout.worldWidth / 2
  const halfH = layout.worldHeight / 2

  const flowers = useMemo(() => {
    const result: { x: number; y: number; color: number }[] = []
    let seed = 7000
    let attempts = 0
    while (result.length < 25 && attempts < 200) {
      attempts++
      seed++
      const fx = -halfW + seededRandom(seed) * layout.worldWidth
      const fy = -halfH + seededRandom(seed + 1) * layout.worldHeight
      if (!overlapsRoom(fx, fy, layout)) {
        const colorIdx = Math.floor(seededRandom(seed + 2) * 4)
        result.push({ x: fx, y: fy, color: FLOWER_COLORS[colorIdx] })
      }
    }
    return result
  }, [layout, halfW, halfH])

  const rocks = useMemo(() => {
    const result: { x: number; y: number; w: number; h: number; color: number }[] = []
    let seed = 8000
    let attempts = 0
    while (result.length < 10 && attempts < 100) {
      attempts++
      seed++
      const rx = -halfW + seededRandom(seed) * layout.worldWidth
      const ry = -halfH + seededRandom(seed + 1) * layout.worldHeight
      if (!overlapsRoom(rx, ry, layout)) {
        const horizontal = seededRandom(seed + 2) > 0.5
        result.push({
          x: rx,
          y: ry,
          w: horizontal ? 3 : 2,
          h: horizontal ? 2 : 3,
          color: seededRandom(seed + 3) > 0.5 ? 0x888888 : 0x999999,
        })
      }
    }
    return result
  }, [layout, halfW, halfH])

  // Well position: below and right of HQ
  const wellPos = useMemo(() => {
    const { hqPos, hqWidth, hqHeight } = layout
    return {
      x: hqPos.x + hqWidth * TILE_SIZE + TILE_SIZE * 2,
      y: hqPos.y + hqHeight * TILE_SIZE + TILE_SIZE,
    }
  }, [layout])

  // Fence posts around HQ perimeter
  const fencePosts = useMemo(() => {
    const { hqPos, hqWidth, hqHeight } = layout
    const posts: { x: number; y: number }[] = []
    const left = hqPos.x - TILE_SIZE
    const right = hqPos.x + hqWidth * TILE_SIZE + TILE_SIZE - 2
    const top = hqPos.y - TILE_SIZE
    const bottom = hqPos.y + hqHeight * TILE_SIZE + TILE_SIZE - 4
    const spacing = TILE_SIZE * 2

    // Top and bottom
    for (let x = left; x <= right; x += spacing) {
      posts.push({ x, y: top })
      posts.push({ x, y: bottom })
    }
    // Left and right
    for (let y = top + spacing; y < bottom; y += spacing) {
      posts.push({ x: left, y })
      posts.push({ x: right, y })
    }
    return posts
  }, [layout])

  // Sign positions at a couple locations
  const signs = useMemo(() => {
    const { hqPos, hqHeight } = layout
    const result: { x: number; y: number }[] = []
    // Sign below HQ near path
    result.push({
      x: hqPos.x - TILE_SIZE * 3,
      y: hqPos.y + hqHeight * TILE_SIZE + TILE_SIZE * 2,
    })
    // Sign near first rig if it exists
    if (layout.rigPositions.length > 0) {
      const rig = layout.rigPositions[0]
      result.push({
        x: rig.x - TILE_SIZE * 2,
        y: rig.y - TILE_SIZE,
      })
    }
    return result
  }, [layout])

  const draw = useCallback(
    (g: Graphics) => {
      g.clear()

      // Flowers: 3x3 colored pixel clusters
      for (const f of flowers) {
        g.rect(f.x, f.y, 3, 3).fill(f.color)
        // Center pixel brighter
        g.rect(f.x + 1, f.y + 1, 1, 1).fill(0xffffff)
      }

      // Rocks: small gray shapes
      for (const r of rocks) {
        g.rect(r.x, r.y, r.w, r.h).fill(r.color)
      }

      // Fence around HQ
      for (let i = 0; i < fencePosts.length; i++) {
        const post = fencePosts[i]
        // Vertical post
        g.rect(post.x, post.y, 2, 4).fill(COLORS.fence)
      }
      // Horizontal rails between adjacent posts on same edge
      const { hqPos, hqWidth, hqHeight } = layout
      const fenceLeft = hqPos.x - TILE_SIZE
      const fenceRight = hqPos.x + hqWidth * TILE_SIZE + TILE_SIZE - 2
      const fenceTop = hqPos.y - TILE_SIZE
      const fenceBottom = hqPos.y + hqHeight * TILE_SIZE + TILE_SIZE - 4
      // Top rail
      g.rect(fenceLeft, fenceTop + 1, fenceRight - fenceLeft + 2, 1).fill(COLORS.fence)
      // Bottom rail
      g.rect(fenceLeft, fenceBottom + 1, fenceRight - fenceLeft + 2, 1).fill(COLORS.fence)
      // Left rail
      g.rect(fenceLeft, fenceTop, 1, fenceBottom - fenceTop + 4).fill(COLORS.fence)
      // Right rail
      g.rect(fenceRight + 1, fenceTop, 1, fenceBottom - fenceTop + 4).fill(COLORS.fence)

      // Well / fountain
      const wellSize = 4 * TILE_SIZE
      const rimWidth = 2
      // Stone rim
      g.rect(
        wellPos.x - rimWidth,
        wellPos.y - rimWidth,
        wellSize + rimWidth * 2,
        wellSize + rimWidth * 2
      ).fill(COLORS.wall)
      // Water
      g.rect(wellPos.x, wellPos.y, wellSize, wellSize).fill(COLORS.water)

      // Wooden signs
      for (const s of signs) {
        // Post
        g.rect(s.x + 2, s.y, 2, 8).fill(COLORS.sign)
        // Board
        g.rect(s.x, s.y - 2, 6, 4).fill(COLORS.sign)
      }
    },
    [flowers, rocks, fencePosts, wellPos, signs, layout]
  )

  return <pixiGraphics draw={draw} />
}
